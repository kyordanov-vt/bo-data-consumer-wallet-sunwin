const MessageHandler = require('./message-handler');
const NoBufferCommandManager = require('../command/manager/nobuffer-commands-manager');

const WalletModel = require('../command/model/wallet/wallet.model');
const WalletCommand = require('../command/model/wallet/wallet.command');
const WalletDeleteOldIndexCommand = require('../command/model/wallet/wallet-delete-old-index.command');
const WalletDetailCommand = require('../command/model/wallet/wallet.detail.command');

const logger = require('../../lib/logger');
const config = require('../../config');
const {
    NotifyMessageBuilder,
    MESSAGE_TYPES,
    NOTIFY_TYPES,
} = require('../../utils/notify-message');

const NB_PROCESS_MSG = config.NB_PROCESS_MSG || 50;
const INTERVAL_PROCESS_TIME = config.INTERVAL_PROCESS_TIME || 2000;
const MAX_NUMBER_PROCESS_BATCH = config.MAX_NUMBER_PROCESS_WALLET_BATCH || 5;
const DELAY_PROCESS_TIME = config.WALLET_DELAY_PROCESS_TIME || 5000;
const ACCEPTED_RESPONSE_CODES = ['2001'];
const MAX_INGEST_RETRY = 3;
const MAX_DELETE_OLD_INDEX_RETRY = 3;

class WalletMessageHandler extends MessageHandler {
    constructor() {
        super(
            new NoBufferCommandManager({
                numberProcessMessages: NB_PROCESS_MSG,
                intervalProcessTime: INTERVAL_PROCESS_TIME,
                maxNumberProcessBatch: 1,
                delayProcessTime: DELAY_PROCESS_TIME,
                name: 'Wallet Command Manager',
            }),
        );
        this.walletDetailsCommandManager = new NoBufferCommandManager({
            numberProcessMessages: NB_PROCESS_MSG,
            intervalProcessTime: INTERVAL_PROCESS_TIME,
            maxNumberProcessBatch: MAX_NUMBER_PROCESS_BATCH,
            delayProcessTime: DELAY_PROCESS_TIME,
            name: 'Wallet Details Command Manager',
        });

        this._ingestQueue = [];
        this._isRunning = false;
        this._deleteOldIndexQueue = [];
        this._deleteOldIndexRunning = false;
    }

    processData(gameresult, rawMsg) {
        this._ingestQueue.push({ gameresult, rawMsg });
        this._runIngest();
    }

    async _runIngest() {
        if (this._isRunning) return;
        this._isRunning = true;

        while (this._ingestQueue.length > 0) {
            const item = this._ingestQueue.shift();
            try {
                await this._buildMessage(item);
            } catch (err) {
                logger.logError('[WalletHandler] build failed: %s', err);
                item._ingestRetry = (item._ingestRetry || 0) + 1;
                if (item._ingestRetry <= MAX_INGEST_RETRY) {
                    this._ingestQueue.unshift(item);
                } else {
                    logger.logError('[WalletHandler] drop after %s retries: %j', MAX_INGEST_RETRY, item.rawMsg);
                }
            }
        }

        this._isRunning = false;
    }

    async _buildMessage(item) {
        const { gameresult, rawMsg } = item;
        const startTime = Date.now();
        let outcome = 'ok';

        try {
            const walletModel = gameresult.version === 'v2'
                ? await WalletModel.buildV2(gameresult, rawMsg)
                : await WalletModel.build(gameresult, rawMsg);

            if (!walletModel || walletModel.isSkipped()) {
                outcome = 'skipped';
                return;
            }

            const responseCode = walletModel && walletModel.msg && walletModel.msg.response && walletModel.msg.response.code;
            const isAcceptedResponseCode = ACCEPTED_RESPONSE_CODES.includes(`${responseCode}`);

            if ((walletModel.msg && walletModel.msg.responseStatus == 'success') || isAcceptedResponseCode) {
                const walletCommand = new WalletCommand({ data: walletModel });
                if (walletCommand.isValid()) {
                    this.commandManager.push(walletCommand);
                }

                this._scheduleDeleteOldIndex(walletModel, gameresult);
            }

            const walletDetailCommand = new WalletDetailCommand({ data: walletModel });
            if (walletDetailCommand.isValid()) {
                this.walletDetailsCommandManager.push(walletDetailCommand);
            }
        } catch (err) {
            outcome = 'error';
            throw err;
        } finally {
            const durationMs = Date.now() - startTime;
            const userId = gameresult && gameresult.userId;
            const version = (gameresult && gameresult.version) || 'v1';
            const transactionId =
                (gameresult &&
                    gameresult.logInfo &&
                    gameresult.logInfo.request &&
                    gameresult.logInfo.request.transaction_id) ||
                (gameresult &&
                    gameresult.logInfo &&
                    gameresult.logInfo.gamemsRequest &&
                    gameresult.logInfo.gamemsRequest.transaction_id);
            const msg =
                '[Wallet Handler] processData in %s ms, userId=%s, txnId=%s, version=%s, outcome=%s';

            if (durationMs >= config.WALLET_SLOW_PROCESS_MS) {
                logger.logInfo(msg, durationMs, userId, transactionId, version, outcome);
            } else {
                logger.logDebug(msg, durationMs, userId, transactionId, version, outcome);
            }
        }
    }

    _scheduleDeleteOldIndex(walletModel, gameresult) {
        this._deleteOldIndexQueue.push({ walletModel, gameresult });
        this._runDeleteOldIndex();
    }

    async _runDeleteOldIndex() {
        if (this._deleteOldIndexRunning) return;
        this._deleteOldIndexRunning = true;

        while (this._deleteOldIndexQueue.length > 0) {
            const item = this._deleteOldIndexQueue.shift();
            try {
                const { walletModel, gameresult } = item;
                const deleteOldIndexStartTime = Date.now();
                const deleteOldIndexCommand = await WalletDeleteOldIndexCommand.build({ data: walletModel });
                const deleteOldIndexDurationMs = Date.now() - deleteOldIndexStartTime;
                const deleteOldIndexMsg =
                    '[Wallet Handler] deleteOldIndexCommand.build in %s ms, userId=%s, txnId=%s, isValid=%s';
                const deleteOldIndexTxnId = walletModel.msg && walletModel.msg.transaction_id;
                if (deleteOldIndexDurationMs >= config.WALLET_SLOW_PROCESS_MS) {
                    logger.logInfo(
                        deleteOldIndexMsg,
                        deleteOldIndexDurationMs,
                        gameresult.userId,
                        deleteOldIndexTxnId,
                        deleteOldIndexCommand.isValid(),
                    );
                } else {
                    logger.logDebug(
                        deleteOldIndexMsg,
                        deleteOldIndexDurationMs,
                        gameresult.userId,
                        deleteOldIndexTxnId,
                        deleteOldIndexCommand.isValid(),
                    );
                }
                if (deleteOldIndexCommand.isValid()) {
                    this.commandManager.push(deleteOldIndexCommand);
                }
            } catch (err) {
                logger.logError('[WalletHandler] deleteOldIndex build failed: %s', err);
                item._deleteOldIndexRetry = (item._deleteOldIndexRetry || 0) + 1;
                if (item._deleteOldIndexRetry <= MAX_DELETE_OLD_INDEX_RETRY) {
                    this._deleteOldIndexQueue.unshift(item);
                } else {
                    logger.logError(
                        '[WalletHandler] deleteOldIndex drop after %s retries: userId=%s',
                        MAX_DELETE_OLD_INDEX_RETRY,
                        item.gameresult && item.gameresult.userId,
                    );
                }
            }
        }

        this._deleteOldIndexRunning = false;
    }

    stop(cb) {
        const waitIngest = () => {
            if (
                this._ingestQueue.length === 0 && !this._isRunning
                && this._deleteOldIndexQueue.length === 0 && !this._deleteOldIndexRunning
            ) {
                let i = 0;
                const done = () => { if (++i === 2) cb(); };
                this.commandManager.stop(done);
                this.walletDetailsCommandManager.stop(done);
            } else {
                setTimeout(waitIngest, 500);
            }
        };
        waitIngest();
    }

    getQueueLength() {
        return (
            this._ingestQueue.length +
            this._deleteOldIndexQueue.length +
            this.commandManager.getQueueLength() +
            this.walletDetailsCommandManager.getQueueLength()
        );
    }

    buildNotifyMessage(gameresult) {
        try {
            if (!gameresult) gameresult = {};
            if (!gameresult.logInfo) gameresult.logInfo = {};
            if (!gameresult.logInfo.request) gameresult.logInfo.request = {};
            if (!gameresult.logInfo.request.data) gameresult.logInfo.request.data = {};
            if (!gameresult.logInfo.response) gameresult.logInfo.response = {};
            if (!gameresult.logInfo.gamemsRequest) gameresult.logInfo.gamemsRequest = {};
            if (!gameresult.logInfo.gamemsRequest.data) gameresult.logInfo.gamemsRequest.data = {};

            const status = gameresult?.logInfo?.status || 'unknown';

            // [Fix memmory-leak] Just send if wallet status !== success
            if (status == 'success') {
                return null;
            }

            const responseCode = gameresult?.logInfo?.response?.code || null;
            const userId = gameresult?.logInfo?.request?.userId;
            const action = gameresult?.logInfo?.action;
            const walletType =
                gameresult?.logInfo?.response?.walletType ||
                gameresult?.logInfo?.request?.walletType;
            const gameId =
                gameresult?.logInfo?.request?.data.gameId ||
                gameresult?.logInfo?.gamemsRequest?.data?.game_id;
            const gameRoundId =
                gameresult?.logInfo?.request?.data.gameRoundId ||
                gameresult?.logInfo?.gamemsRequest?.data?.game_round_id;
            const ticketId =
                gameresult?.logInfo?.gamemsRequest?.data?.game_ticket_id ||
                gameresult?.logInfo?.request?.data.gameTicketId;
            const txnId =
                gameresult?.logInfo?.response?.transactionId ||
                gameresult?.logInfo?.gamemsRequest?.transaction_id;
            const amount =
                gameresult?.logInfo?.request?.money ||
                gameresult?.logInfo?.gamemsRequest?.amount;
            const currency =
                gameresult?.logInfo?.request?.data.gameCurrency ||
                gameresult?.logInfo?.gamemsRequest?.data?.game_currency;
            const summary =
                gameresult?.logInfo?.request?.data.gameYourBet ||
                gameresult?.logInfo?.gamemsRequest?.data?.game_your_bet ||
                '';

            const builder = new NotifyMessageBuilder()
                .withId(ticketId)
                .withSource(gameresult.service || 'wallet')
                .withCategory(gameresult?.category || 'wallet')
                .withType(status === 'success' ? NOTIFY_TYPES.INFO : NOTIFY_TYPES.ERROR)
                .withCreatedAt(gameresult?.timeUTC || Date.now())
                .withContent({
                    message_type: MESSAGE_TYPES.TEXT,
                    message: summary || 'message processed',
                    metadata: {
                        log_type: gameresult?.logType || null,
                        status,
                        response_code: responseCode,
                        transaction_id: txnId || null,
                        user_id: userId || null,
                        wallet_type: walletType || null,
                        action: action || null,
                        game_id: gameId || null,
                        game_round_id: gameRoundId || null,
                        ticket_id: ticketId || null,
                        amount: amount ?? null,
                        currency: currency || null,
                    },
                })
                .withTags([gameresult?.category, gameresult?.service]);

            return builder.build();
        } catch (err) {
            return null;
        }
    }

    buildHealthCheckMessage() {
        const builder = new NotifyMessageBuilder()
            .withSource('wallet')
            .withCategory('health-check')
            .withType(NOTIFY_TYPES.WARN)
            .withCreatedAt(Date.now())
            .withContent({
                message_type: MESSAGE_TYPES.TEXT,
                message: `**⚠️!!!** Wallet consumer has not received messages at least 15 minutes **!!!**`,
                options: { parse_mode: 'Markdown' },
            })
            .withTags(['health-check', 'wallet']);
        return builder.build();
    }
}

module.exports = WalletMessageHandler;

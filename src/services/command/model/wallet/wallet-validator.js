const TITLE_ERROR = '[ERROR-LOG] WALLET:';
const SERVICE_TYPE_IGNORE = ['kts', 'ktf'];
class WalletValidator {
    static validate(walletResult, rawMsg) {
        const walletTicketModel = walletResult.msg;
        if (!walletTicketModel.ticket_id && !walletTicketModel.transaction_id) {
            const { service_id, user_id } = walletTicketModel;
            throw new Error(`${TITLE_ERROR} - ${service_id} - ${user_id}- ${rawMsg && rawMsg.timeUTC}  - is missing ticket_id & transaction_id`);
        }
        if (walletTicketModel && SERVICE_TYPE_IGNORE.includes(walletTicketModel.service_category)) {
            return true;
        }

        // rule 1.game stake = 0, game gain > 0 -> wrong 
        // 1.1 In the case: where the game gives a user a promotion,
        // the system accepts  game_stake equal to 0 and game_gain greater than 0.
        const isPromotion = walletTicketModel && walletTicketModel.bet_type_id == '1111' && walletTicketModel.game_stake === 0;
        if ((walletTicketModel && walletTicketModel.game_stake === 0 && walletTicketModel.game_gain > 0) && !isPromotion) {
            const { game_gain, ticket_id, service_id, user_id } = walletTicketModel;
            throw new Error(`${TITLE_ERROR} game_stake == 0 and game_gain = ${game_gain} > 0 in : 
            \n ticket_id: ${ticket_id} \n game_id: ${service_id} \n user_id: ${user_id}`);
        }

        return true;
    }
}

module.exports = WalletValidator;
const grpc = require('grpc');
const protoLoader = require('@grpc/proto-loader');
const { JACKPOT_SERVICE_GRPC_HOST } = require('../../../config');
const SORT_MAPPING = {
    "JACKPOT_ID": 0,
    "MONEY": 1,
}
function _callGrpcService(client, method, payload) {
    return new Promise((resolve, reject) => {
        client[method](payload, async (err, response) => {
            if (err) {
                reject(err);
            }
            resolve(response);
        });
    });
}

class JackpotGRPCService {
    constructor({ PROTO_PATH, config, hosts = [] }) {
        this.PROTO_PATH = PROTO_PATH;
        this.config = {
            keepCase: true,
            longs: String,
            enums: String,
            defaults: true,
            oneofs: true,
            ...config,
        };
        this.hosts = hosts;
        this.clients = this.init();
    }

    init() {
        const { PROTO_PATH, config, hosts } = this;
        const packageDefinition = protoLoader.loadSync(PROTO_PATH, config);
        const service = grpc.loadPackageDefinition(packageDefinition);
        return hosts.map((host) => new service.JackpotService(host, grpc.credentials.createInsecure()));
    }

    async getLogs() {
        try {
            const { clients } = this;
            const promises = clients.map((client) => _callGrpcService(client, 'getJackpots', {}));
            const responses = await Promise.all(promises);

            let allJackpot = {};
            responses.forEach(aResponse => {
                allJackpot = Object.assign(allJackpot, JSON.parse(aResponse.data));
            })
            const listJackpotResponse = {};

            Object.keys(allJackpot).forEach((serviceId) => {
                Object.keys(allJackpot[serviceId]).forEach( (jackpotId) => {
                    listJackpotResponse[jackpotId] = parseFloat(allJackpot[serviceId][jackpotId]);
                })
            });

            return listJackpotResponse;
        } catch (err) {
            throw ServerError('Error when getting jackpot list logs.', err);
        }
    }
}

module.exports = new JackpotGRPCService({
    PROTO_PATH: `${__dirname}/jackpot.proto`,
    hosts: JACKPOT_SERVICE_GRPC_HOST,
});

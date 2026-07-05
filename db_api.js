import * as db from './db_services.js'

export function registerDbRoutes(app) {
    app.post('/mastgate/api/relay', addRelay);
    app.delete('/mastgate/api/relay/:relay', deleteRelay);
    app.get('/mastgate/api/relay', getRelays);

    app.post('/mastgate/api/domain', addDomain);
    app.delete('/mastgate/api/domain/:domain', deleteDomain);
    app.get('/mastgate/api/domain', getDomains);
}

async function addRelay(req, res) {
    try{
        await db.addRelay(req.body)
    }catch(e){
        res.json(500)
        return
    }
    res.json(200);
}

async function deleteRelay(req, res) {
    try{
        await db.deleteRelay(req.params.relay)
    }catch(e){
        res.status(500)
        return
    }
    res.sendStatus(200);
}

async function getRelays(req, res) {
    let relays = await db.getAllRelays()
    res.json(relays);
}

async function addDomain(req, res) {
    try{
        await db.addDomain(req.body.domain)
    }catch(e){
        res.json(500)
        return
    }
    res.json(200);
}

async function deleteDomain(req, res) {
    try{
        await db.deleteDomain(req.params.domain)
    }catch(e){
        res.status(500)
        return
    }
    res.sendStatus(200);
}

async function getDomains(req, res) {
    let domains = await db.getAllDomains()
    res.json(domains);
}

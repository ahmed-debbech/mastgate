import express from 'express'
import { registerDbRoutes } from './db_api.js';
import { getAllDomains, getAllRelays } from './db_services.js';
import { readCache, readCacheStartWith } from './cache.js';

export function startMastgateFace(){
    const app = express()
    app.use(express.urlencoded({ extended: true }));
    app.use(express.json())
    
    app.set("view engine", "ejs");
    app.set("views", "./views");

    app.get('/mastgate', async (req, res) => {
    const dashboardData = {
        tot_reqs: readCache("tot_reqs"),
        tot_rej: readCache("tot_rej"),
        tot_acc: readCache("tot_acc"),
        list_of_relays: (await getAllRelays()).map(name => ({ name, actions: readCache("r_" + name)  || 0 })),
        list_of_rejected_domains: readCacheStartWith("j_").map(name => ({domain: name.substring(2)})),
        list_of_allowed_domains: (await getAllDomains()).map(name => ({ name, actions: readCache("d_" + name) || 0 }))
        };
        res.render("index", dashboardData)
    })

    registerDbRoutes(app)

    app.listen("3103", () => {
    console.log(`Mastgate stuff is up and running internally!`)
    })
}
import express from 'express'
import { registerDbRoutes } from './db_api.js';
import { getAllDomains, getAllRelays } from './db_services.js';
import { GeneralCache } from './cache.js';

export function startMastgateFace(){
    const app = express()
    app.use(express.urlencoded({ extended: true }));
    app.use(express.json())
    
    app.set("view engine", "ejs");
    app.set("views", "./views");

    app.get('/mastgate', async (req, res) => {
    const dashboardData = {
        tot_reqs: GeneralCache.get("tot_reqs"),
        
        tot_rej: GeneralCache.get("tot_rej"),
        tot_acc: GeneralCache.get("tot_acc"),

        list_of_relays: await getAllRelays(),

        list_of_allowed_domains: await getAllDomains()
        };
        res.render("index", dashboardData)
    })

    registerDbRoutes(app)

    app.listen("3103", () => {
    console.log(`Mastgate stuff is up and running internally!`)
    })
}
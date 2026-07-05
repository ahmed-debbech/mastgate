import { getAllRelays, getAllDomains } from "./db_services.js" 

export function isGoingToMastGate(req){
    return req.url.startsWith("/mastgate")
}

export function tryGetKeyIdFromSignatureHeader(req){
    if(!req.headers["signature"]) return null

    let sig = req.headers["signature"]
    let parts = sig.split(",")
    let keyId = parts[0].split('"')[1]
    return keyId
}

export async function keyIdBelongsToRelay(keyId){

    if(!keyId.startsWith("https://")) return false
    let relays = await getAllRelays()
    for(let relay of relays){
        if(keyId.includes(relay)) return true
    }
    return false
}

export async function isOriginalActorDomainAllowed(body){
    if(!body) return false
    
    let parsed = JSON.parse(body)
    if(!parsed || parsed == "") return false

    let url = ""
    try {
        url = new URL(parsed.actor);
    }catch(e){
        console.log("could not parse original actor URL " + e )
        return false
    }
    let allowedDomains = await getAllDomains()
    for(let allowedDomain of allowedDomains){
        if(allowedDomain == url.hostname){
            return true
        }
    }
    return false
}
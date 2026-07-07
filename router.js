import { GeneralCache } from './cache.js';
import { isGoingToMastGate, keyIdBelongsToRelay, isOriginalActorDomainAllowed, tryGetKeyIdFromSignatureHeader, isAcceptActivity, getOriginalActorDomain  } from './logic.js';
import axios from "axios";

export async function canPassToProxy(originalReq, bodyStream, res){

    if(isGoingToMastGate(originalReq)){
        const target = new URL(originalReq.url, "http://localhost:3103");        
        const axiosRes = await axios({
        method: originalReq.method,
        url: target,
        headers: originalReq.headers,
        data: bodyStream,
        responseType: "stream",
        validateStatus: () => true, // Don't throw on 4xx/5xx
        });
        res.writeHead(axiosRes.status, axiosRes.headers);
        axiosRes.data.pipe(res);
        return false
    }
    if(originalReq.url.includes("/inbox") && originalReq.method == "POST"){
        let chunks = [];
        for await (const chunk of bodyStream) {
            chunks.push(chunk);
        }
        let staticBody = Buffer.concat(chunks);
        if(isAcceptActivity(staticBody)){
            return true;
        }

        let printer = ""
        let keyId = tryGetKeyIdFromSignatureHeader(originalReq)
        if (keyId && (await keyIdBelongsToRelay(keyId))) {
            
            let tot_reqs = GeneralCache.get("tot_reqs")
            GeneralCache.set("tot_reqs", !tot_reqs ? 1 : tot_reqs+1)
            printer += "[RELAY] " + keyId + " "
            
            let actorDomain = getOriginalActorDomain(staticBody)
            
            if(!(await isOriginalActorDomainAllowed(actorDomain))){
                printer += "[DOMAIN] " + (actorDomain? actorDomain : "N/A")
                console.log("[[REJECTED]] " + printer)
                res.writeHead(200);
                res.end("OK");
                let tot_rej = GeneralCache.get("tot_rej")
                GeneralCache.set("tot_rej", !tot_rej ? 1 : tot_rej+1)
                return false
            } else {
                printer += "[DOMAIN] " + (actorDomain ? actorDomain : "N/A") 
                console.log("[[ACCEPTED]] " + printer)
                let tot_acc = GeneralCache.get("tot_acc")
                GeneralCache.set("tot_acc", !tot_acc ? 1 : tot_acc+1)
            }
        }
    }
    return true
}
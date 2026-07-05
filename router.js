import { GeneralCache } from './cache.js';
import { isGoingToMastGate, keyIdBelongsToRelay, isOriginalActorDomainAllowed, tryGetKeyIdFromSignatureHeader  } from './logic.js';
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
        let tot_reqs = GeneralCache.get("tot_reqs")
        GeneralCache.set("tot_reqs", !tot_reqs ? 1 : tot_reqs+1)
    
        let chunks = [];
        for await (const chunk of bodyStream) {
            chunks.push(chunk);
        }
        let staticBody = Buffer.concat(chunks);

        let keyId = tryGetKeyIdFromSignatureHeader(originalReq)
        if(
            (keyId && keyIdBelongsToRelay(keyId)) &&
            !(await isOriginalActorDomainAllowed(staticBody))
        ){
            res.writeHead(200);
            res.end("OK");
            let tot_rej = GeneralCache.get("tot_rej")
            GeneralCache.set("tot_rej", !tot_rej ? 1 : tot_rej+1)
            return false
        } else {
            let tot_acc = GeneralCache.get("tot_acc")
            GeneralCache.set("tot_acc", !tot_acc ? 1 : tot_acc+1)
        }
    }
    return true
}
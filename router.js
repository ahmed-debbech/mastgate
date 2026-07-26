import { readAndIncrement, writeCache } from './cache.js';
import { isGoingToMastGate, keyIdBelongsToRelay, isOriginalActorDomainAllowed, tryGetKeyIdFromSignatureHeader, isAcceptActivity, getOriginalActorDomain  } from './logic.js';
import axios from "axios";
import { bytesToBody, RouterLogger } from './utils.js';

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
        let staticBody = await bytesToBody(bodyStream)
        
        if(isAcceptActivity(staticBody)){
            return true;
        }

        let logger = new RouterLogger()
        let keyId = tryGetKeyIdFromSignatureHeader(originalReq)
        if (keyId && (await keyIdBelongsToRelay(keyId))) {
            
            readAndIncrement("tot_reqs")
            logger.setRelay(keyId)

            let actorDomain = getOriginalActorDomain(staticBody)
            if(!(await isOriginalActorDomainAllowed(actorDomain))){
                logger.setDomain(actorDomain).print("REJECT")

                res.writeHead(200);
                res.end("OK");
                readAndIncrement("tot_rej")
                writeCache("j_"+actorDomain, actorDomain)
                return false
            } else {
                logger.setDomain(actorDomain).print("ACCEPT")
                readAndIncrement("tot_acc")
                readAndIncrement("r_"+(new URL(keyId)).hostname)
                readAndIncrement("d_"+actorDomain)
            }
        }
    }
    return true
}
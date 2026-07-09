export async function bytesToBody(bodyStream){
    let chunks = [];
    for await (const chunk of bodyStream) {
        chunks.push(chunk);
    }
    return Buffer.concat(chunks);
}

export class RouterLogger {
    constructor(){
        this.line = ""
        this.relay = ""
        this.domain = ""
    }

    setRelay(relay){
        let url
        try {
            url = new URL(relay)
        }catch(e){
            this.line += "[RELAY] " + "N/A" + " "
            return
        }
        this.line += "[RELAY] " + url.hostname + " "
        return this
    }

    setDomain(domain){
        this.line += "[DOMAIN] " + (domain? domain : "N/A")
        return this
    }

    print(state) {
        if (state == "ACCEPT") {
            console.log("[[ACCEPT]] " + this.line)
        }
        if (state == "REJECT") {
            console.log("[[REJECT]] " + this.line)
        }
    }
}
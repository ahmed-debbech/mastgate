import { NodeCache } from '@cacheable/node-cache'

const GeneralCache = new NodeCache();

export function readAndIncrement(name){
    let vari = GeneralCache.get(name)
    GeneralCache.set(name, !vari ? 1 : vari+1)
}

export function readCache(name){
    return GeneralCache.get(name)
}

export function writeCache(name, value) {
    GeneralCache.set(name, value)
}

export function readCacheStartWith(name){
    return GeneralCache.keys().filter(key => key.startsWith(name));
}
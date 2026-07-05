# Mastgate - Fediverse Relay Filter

### What is this?
This is a simple proxy that filters federated content coming from relays, either pass it to your Mastodon instance or reject it. Based on the remote instance hostname.

#### Motivation
* Most of the relays traffic i don't care about.
* My mastodon instance's storage is always full of content i don't care about, i want to save space for only what matters to me.

### How does it look like?
![Alt text](/.screenshots/sc.png?raw=true "Optional Title")

### How to use it?
1 - Run `cp .env.sample .env`

2 - Set your mastodon instance URL in .env 

3 - Forward the Mastodon instance's traffic to Mastgate (if you already use a reverse proxy). 

4 - Run `docker compose up -d` to start 

5 - Go to `http://mastgate_ip:port/mastgate` to configure what relays to expect traffic from, usually the ones you configured in you own instance. \
Also set the allowed instances  that their traffic is coming from the relays.

**TL;DR:** The relays configured are the ones Mastgate consider to filter their traffic based on the allowed domains set, in other words Mastgate is only aware of the traffic that is coming from configured relays. Everything else is forwarded immediately to your instance.

### How Mastgate does the filtering?

1 - Mastgate filters whatever hitting your `/inbox` endpoint of your instance which accepts federated traffic. 

2 - Mastgate then checks if the Signature header contains one of the relay names.

3 - If yes, Mastgate checks the body of the request and determines the actor field and checks if the remote server name of the actor is allowed.

4 - If yes, it gets forwarded to your instance. If no, it is rejected and never reaches your instance.


#### A work in progress by Ahmed Debbech.
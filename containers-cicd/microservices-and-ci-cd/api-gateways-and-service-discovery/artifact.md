# Reading: API gateways and service discovery

## Objectives

- Explain what an API gateway does for clients that use several services: one entry point, routing, and shared concerns such as authentication
- Explain service discovery and tell client-side discovery from server-side discovery
- Relate Compose's service-name DNS resolution to service discovery

## Teaching

An API gateway is one entry point in front of your services. Clients call it, and it routes each request to the right service. It also handles shared concerns once:

| Concern | What the gateway does |
| --- | --- |
| Routing | Sends each request to the service that owns its path |
| Authentication | Checks who is calling |
| Rate limiting | Caps how often a client may call |

Client, gateway and two servicesA client calls one gateway, which routes to two services. client gateway orders reports

Clients know one address.

Service discovery answers one question: where is an instance (a running copy of a service) right now? A service registry keeps that list.

- Client-side discovery: the caller asks the registry, then chooses an instance itself.
- Server-side discovery: the caller sends to a router at a well-known address, such as a load balancer or a proxy (a program that forwards calls for others). The router asks the registry and forwards the request.

On a Compose network, containers find each other by service name, as in `http://api:8080`.

## Recap

- An API gateway gives clients one entry point, routes requests and centralises shared concerns.
- Client-side discovery: the caller asks the registry. Server-side discovery: a router asks it.
- Compose service names are a simple form of discovery: containers call each other by name, not by IP address.

## Cheat sheet

Where to act: Choose the situation with no token first.

Next step: Ask where the shared authentication check can run so that services are never reached.

Where to act: Start with the first row.

Next step: For each row, ask who talks to the registry: the caller, or something in front of the caller.

A company phone directory lists a department, not a person at a desk. When someone moves desks, callers still dial the same department name and reach the right place.

A stable name hides a changing location.

### Quick reference

Close

### Cheat sheet

| Term | Meaning |
| --- | --- |
| API gateway | One entry point for clients: gains decoupled clients and one place for shared concerns; costs one more critical hop |
| Client-side discovery | The caller asks the registry and chooses an instance |
| Server-side discovery | A router asks the registry and forwards the call |
| Compose service name | A stable name for a service on a Compose network; use it instead of an IP address |

## Static interaction alternatives

### predict

Question: a mobile app calls three services directly, each at its own URL. The team splits reports into two services with new addresses. What must change? Options: nothing, because HTTP finds new addresses by itself; only the database schema; the app, because its copies still hold the old URLs; each service’s Dockerfile. Answer: the app, because clients that know addresses change when the layout does.

### explore

State finder: choose a Gateway setting (off or on) and a Situation (a valid request for orders, reports moved to a new address, or a request with no token). A trace shows the path. Without a gateway, clients need every service address, a moved service breaks clients, and each public service repeats authentication. With a gateway, clients know one address, a moved service is a route change, and a request with no token is rejected before any service is called.

### explore

Which kind of discovery is each setup? 1: the caller fetches instances from the registry and picks one (client-side). 2: the caller always sends to a load balancer, which finds a healthy instance (server-side). 3: a proxy on each machine forwards a call to an available instance (server-side).

### mcq

Outside clients reach the shop through the gateway. Inside, reports calls http://api:8080. During an incident the gateway container stops. What still works? Options: nothing, because every call went through the gateway; outside requests fail, but reports still reaches api by its Compose name; outside requests still work, because clients cache each service address; everything works, because the registry reroutes outside traffic. Answer: outside requests fail, but reports still reaches api by its Compose name.

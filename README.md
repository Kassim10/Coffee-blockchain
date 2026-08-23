# Coffee Blockchain Ledger

Detta projekt är ett backend/API byggt med Node.js och Express för att spåra Fair Trade-kaffe genom en blockkedjebaserad logistikliggare.

Syftet är att registrera förflyttningar av kaffepartier mellan exempelvis kaffeodlare, rosterier och kaféer. För att göra det svårt att manipulera tidigare registrerade transaktioner använder blockkedjan en Proof-of-Work-mekanism baserad på SHA-256.

## Tekniker

Projektet använder:

- Node.js
- Express
- Vitest
- Supertest
- Node.js inbyggda `crypto`-modul
- SHA-256
- REST API
- Proof-of-Work
- Test Driven Development (TDD)

## Installation

Klona repot och installera projektets dependencies:

```bash
npm install
```

## Starta applikationen

Starta Express-servern med:

```bash
npm start
```

Servern körs på:

```text
http://localhost:3000
```

## Köra tester

Alla enhets- och integrationstester körs med:

```bash
npm test
```

Projektet innehåller både enhetstester för blockkedjans logik och integrationstester för Express-API:t.

## Blockkedjans struktur

Blockkedjan hanteras av klassen `Blockchain`.

Den innehåller en array med färdiga block:

```js
chain
```

och en separat array för transaktioner som ännu inte har blivit inkluderade i ett block:

```js
pendingTransactions
```

När en ny kaffeförflyttning registreras läggs den först i `pendingTransactions`. När mining genomförs samlas de väntande transaktionerna i ett nytt block som sedan läggs till i blockkedjan.

### Transaktion

Varje transaktion representerar en förflyttning av ett kaffeparti och innehåller:

```json
{
  "sender": "Coffee Farm A",
  "recipient": "Roastery B",
  "batchId": "COFFEE-001",
  "weightKg": 500
}
```

Fälten representerar:

- `sender` - avsändaren av kaffepartiet
- `recipient` - mottagaren av kaffepartiet
- `batchId` - identifierare för kaffepartiet
- `weightKg` - kaffepartiets vikt i kilogram

### Block

Varje block innehåller:

- `index`
- `timestamp`
- `transactions`
- `previousHash`
- `nonce`
- `hash`

`previousHash` innehåller hashvärdet från föregående block. På så sätt kopplas blocken ihop till en kedja.

## Proof-of-Work

Blockkedjan använder SHA-256 genom Node.js inbyggda `crypto`-modul.

När ett nytt block ska godkännas körs en Proof-of-Work-algoritm. Algoritmen hashar blockets innehåll samtidigt som värdet `nonce` ökas.

Mining-loopen fortsätter tills ett hashvärde hittas som börjar med det antal nollor som anges av blockkedjans `difficulty`.

Ett giltigt hashvärde vid difficulty 2 kan exempelvis börja så här:

```text
00abc123...
```

Det innebär att det krävs beräkningsarbete för att skapa ett giltigt block. Om innehållet i ett tidigare block ändras kommer dess hash också att förändras, vilket bryter kopplingen till efterföljande block.

## Difficulty i testmiljön

För att Proof-of-Work-loopen inte ska orsaka onödigt långa tester eller timeouts används en lägre difficulty när testerna körs.

Det hanteras med:

```js
this.difficulty = process.env.NODE_ENV === "test" ? 1 : 2;
```

När:

```text
NODE_ENV === "test"
```

är difficulty satt till `1`.

I den vanliga applikationen är difficulty satt till `2`.

Det gör att testerna kan genomföras snabbt samtidigt som applikationen fortfarande demonstrerar en tyngre Proof-of-Work-process utanför testmiljön.

## REST API

Backend-servern exponerar tre huvudsakliga endpoints.

### GET /blockchain

Returnerar hela blockkedjan tillsammans med eventuella väntande transaktioner.

Exempel:

```http
GET /blockchain
```

Svaret innehåller bland annat:

```json
{
  "chain": [],
  "pendingTransactions": []
}
```

### POST /transactions

Lägger till en ny kaffeförflyttning i `pendingTransactions`.

Exempel på request body:

```json
{
  "sender": "Coffee Farm A",
  "recipient": "Roastery B",
  "batchId": "COFFEE-001",
  "weightKg": 500
}
```

API:t validerar att:

- `sender` finns
- `recipient` finns
- `batchId` finns
- `weightKg` finns
- `weightKg` är ett positivt nummer

En giltig transaktion returnerar HTTP-status `201`.

En ogiltig transaktion returnerar HTTP-status `400`.

### POST /mine

Tar alla väntande transaktioner och skapar ett nytt block.

När endpointen anropas:

1. Ett nytt block skapas.
2. Alla `pendingTransactions` kopieras till blocket.
3. Blocket kopplas till föregående block med `previousHash`.
4. Proof-of-Work genomförs.
5. Det färdiga blocket läggs till i `chain`.
6. `pendingTransactions` töms.
7. Det nya blocket returneras.

Om det inte finns några väntande transaktioner returnerar API:t HTTP-status `400`.

## Testning

Projektet använder Vitest för enhetstester och Supertest för integrationstester.

### Enhetstester

Enhetstesterna testar bland annat:

- generering av SHA-256-hash
- att samma blockdata genererar samma hash
- Proof-of-Work och mining
- tillägg av giltiga transaktioner
- validering av obligatoriska fält
- validering av `weightKg`
- mining av väntande transaktioner
- att `pendingTransactions` töms efter mining

### Integrationstester

Supertest används för att testa Express-API:t.

Integrationstesterna testar:

- `GET /blockchain`
- `POST /transactions`
- giltiga transaktioner
- ogiltiga transaktioner
- `POST /mine`
- mining av väntande transaktioner
- försök att mine:a när inga transaktioner väntar

Alla tester kan köras med:

```bash
npm test
```

## Test Driven Development

Projektet har utvecklats med Test Driven Development (TDD).

För de centrala funktionerna skrevs tester innan motsvarande produktionskod implementerades. Testerna kördes först i ett misslyckat läge (RED). Därefter implementerades funktionaliteten och testerna kördes igen tills de passerade (GREEN).

### TDD-cykel 1 - Hashing och Proof-of-Work

Enhetstester för SHA-256-hashning och Proof-of-Work skrevs innan funktionaliteten implementerades i `Blockchain`-klassen.

**Tester först (RED):**

https://github.com/Kassim10/Coffee-blockchain/commit/88be12b

**Implementation (GREEN):**

https://github.com/Kassim10/Coffee-blockchain/commit/6a681ba

### TDD-cykel 2 - Validering av transaktioner

Tester för hantering och validering av transaktioner skrevs innan motsvarande funktionalitet implementerades.

**Tester först (RED):**

https://github.com/Kassim10/Coffee-blockchain/commit/e8a3987

**Implementation (GREEN):**

https://github.com/Kassim10/Coffee-blockchain/commit/4e176b3

### TDD-cykel 3 - Mining av väntande transaktioner

Testet för att mine:a väntande transaktioner skrevs innan `minePendingTransactions()` implementerades.

**Test först (RED):**

https://github.com/Kassim10/Coffee-blockchain/commit/cc1cddb

**Implementation (GREEN):**

https://github.com/Kassim10/Coffee-blockchain/commit/b2cc41f

### Integrationstester - Express API

REST-API:t testas med Supertest. Integrationstester skrevs för API-endpointsen innan den slutliga Express-implementationen.

**Integrationstester:**

https://github.com/Kassim10/Coffee-blockchain/commit/f3abbc0

**Express-implementation:**

https://github.com/Kassim10/Coffee-blockchain/commit/e64247c

## Projektstruktur

```text
Coffee-blockchain/
│
├── src/
│   ├── blockchain.js
│   ├── server.js
│   └── utils/
│       └── hash.js
│
├── tests/
│   ├── blockchain.test.js
│   └── api.test.js
│
├── .gitignore
├── package.json
├── package-lock.json
├── vitest.config.js
└── README.md
```
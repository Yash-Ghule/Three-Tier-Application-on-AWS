# Three-Tier Application on AWS

A book-list app deployed on AWS as three separate tiers, each on its own EC2 instance, with Prometheus and Grafana monitoring the servers.

## Architecture

```mermaid
flowchart LR
    User["Browser"] -->|"loads the site"| FE["Frontend EC2<br/>React"]
    User -->|"API calls"| BE["Backend EC2<br/>Node.js + Express"]
    subgraph VPC["AWS VPC"]
        FE
        BE -->|"MySQL 3306"| DB["Database EC2<br/>MySQL"]
        Prom["Prometheus"] --> Graf["Grafana"]
    end
    Prom -.->|"scrapes Node Exporter"| FE
    Prom -.-> BE
    Prom -.-> DB
```

| Tier | Runs | Reachable from |
| --- | --- | --- |
| Frontend | React app | The internet |
| Backend | Express REST API | The browser, on the API port |
| Database | MySQL | The backend only |

The React code runs in the visitor's browser, so the browser calls the backend directly. That is why the backend's API port has to be reachable from outside the VPC, while the database is not.

## Monitoring

Node Exporter runs on the EC2 instances, Prometheus collects the metrics, and Grafana dashboards show CPU, memory and disk use.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/books` | List books |
| `POST` | `/books` | Add a book |
| `PUT` | `/books/:id` | Update a book |
| `DELETE` | `/books/:id` | Delete a book |

## Run it locally

You need Node.js 18 or later and MySQL.

```bash
# Database: creates the "test" database with three sample books
mysql -u root -p < backend/test.sql

# Backend
cd backend
cp .env.example .env         # add your MySQL details, and set APP_PORT=8080
npm install
npm start

# Frontend, in a second terminal
cd client
cp .env.example .env         # set REACT_APP_API_BASE_URL=http://localhost:8080
npm install
npm start
```

## Deploy it on AWS

1. Launch three EC2 instances in one VPC, one for each tier.
2. Set the security groups: the frontend and the API port open to visitors, MySQL (3306) open only to the backend's security group, and SSH open only to your own IP address.
3. On the database instance, install MySQL, load `backend/test.sql`, and create a user for the backend.
4. On the backend instance, fill in `backend/.env` and start the API. A `Dockerfile` is included.
5. On the frontend instance, set `REACT_APP_API_BASE_URL` to the backend's address **before** running `npm run build`. React reads it at build time, so a new address needs a new build.
6. Install Node Exporter on the instances, add them as Prometheus targets, and connect Prometheus to Grafana.

## What I would change next

- Put Nginx or a load balancer in front, so the backend no longer needs a public port.
- Move MySQL to Amazon RDS.
- Define the infrastructure in Terraform and deploy through CI/CD.

# Observability

Two independent stacks cover the logging and metrics requirements.

| Requirement | Stack | Where |
|---|---|---|
| Centralized logging | Promtail → Loki → Grafana | this folder |
| Metrics monitoring | Blackbox probes + node-exporter → Prometheus → Grafana | this folder |
| Deployment | Coolify on the VPS | `docs/devops.md` |

## What each component does

- **Promtail** tails the Docker json-file logs, labels every line with the
  container and the Compose service name, parses the JSON bodies both the
  gateway and the NestJS logger emit, and ships them to Loki.
- **Loki** stores the logs and answers label queries such as
  `{service="order"} |= "Error"`.
- **Blackbox exporter** performs an HTTP request against every service health
  endpoint and exposes the result as `probe_success` and
  `probe_duration_seconds`, giving availability and response time without
  changing application code.
- **node-exporter** exposes host CPU, memory, disk and network metrics.
- **Prometheus** scrapes the probes and the exporter on a 15 second interval
  and keeps 15 days of samples.
- **Grafana** provisions Loki and Prometheus as datasources and loads the
  `Local Construction — Services` dashboard, which shows availability, probe
  response time, host CPU and host memory side by side.

## Run it

```bash
# from the repository root
GRAFANA_PASSWORD='choose-a-strong-password' \
  docker compose -f docker/observability/docker-compose.observability.yml up -d
```

| URL | Purpose |
|---|---|
| http://localhost:3001 | Grafana (user `admin`) |
| http://localhost:9090 | Prometheus |
| http://localhost:3100 | Loki |

The app stack must be running in the same Docker network for the probes and the
log collection to see it.

## Demonstrate an error in the logs

1. Stop the order database.
2. Call `POST /api/order` through the gateway, which now returns 503.
3. Open Grafana → Explore → Loki → run:

   ```logql
   {service="order"} |= "Error"
   ```

   The failing request appears with its timestamp and the catalog error, which
   is the "investigate an error in centralized logs" demonstration the brief
   asks for.

## Note on the dashboard

Availability and response time come from blackbox probes, not from in-process
metrics. That keeps the services code unchanged; the tradeoff is that request
rate per endpoint is not measured. Adding a `/metrics` endpoint to each service
with `prom-client` would extend the dashboard with request rate and latency
percentiles.

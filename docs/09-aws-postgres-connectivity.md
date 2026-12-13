# 9. TaskBoard — AWS RDS PostgreSQL Connectivity

## RDS details supplied for this project

| Field | Value |
|---|---|
| RDS instance | `database-2` |
| Engine | PostgreSQL |
| Endpoint | `database-2.c5uoiasy08xx.ap-southeast-2.rds.amazonaws.com` |
| Port | `5432` |
| Database | `postgres` |
| Master username | `postgres` |
| Region | `ap-southeast-2` |
| Public accessibility | Reported as disabled during initial troubleshooting |

No password is included in this document.

## Why the local Ubuntu connection was refused

The connection attempt resolved the endpoint to `13.237.113.171` but returned `Connection refused`. The RDS instance was reported as not publicly accessible. A security-group inbound rule allowing a laptop IP does not, by itself, make a private RDS instance publicly reachable.

## Recommended production connectivity

Use private networking:

```text
Ubuntu administrator
       |
       | SSH / SSM / VPN as approved
       v
EC2 bastion or private admin host
       |
       | TCP 5432 within VPC
       v
RDS PostgreSQL
```

For the application:

```text
ECS task security group
       |
       | TCP 5432
       v
RDS security group
```

The RDS security group inbound rule should reference the ECS task security group for application access, not a public internet range.

## Connect from Ubuntu (only if network access is enabled)

Install the client:

```bash
sudo apt update
sudo apt install postgresql-client -y
```

Connect:

```bash
psql -h database-2.c5uoiasy08xx.ap-southeast-2.rds.amazonaws.com \
  -p 5432 \
  -U postgres \
  -d postgres \
  -W
```

The local machine must have a valid network route to the RDS endpoint. If RDS remains private, use an EC2 host in the VPC, VPN, or another approved private path.

## Public-access option for temporary development only

If there is an approved reason to connect directly from a laptop:

1. Modify the RDS instance and enable Public access.
2. Ensure its DB subnet group uses subnets with a route to an Internet Gateway.
3. Ensure network ACLs permit the required traffic.
4. Add a narrowly scoped inbound rule to the RDS security group:
   - Type: PostgreSQL
   - Protocol: TCP
   - Port: `5432`
   - Source: your current public IP with `/32`.
5. Confirm your public IP has not changed.
6. Test TCP connectivity and then authenticate.

Example IP rule from the user's earlier terminal output (verify it is still current before use):

```text
49.43.227.182/32
```

Never use `0.0.0.0/0` for PostgreSQL. Public accessibility increases exposure and is not recommended for production.

## Test the TCP path

```bash
nc -vz database-2.c5uoiasy08xx.ap-southeast-2.rds.amazonaws.com 5432
```

A successful TCP test only confirms network reachability. It does not prove that the database username/password or database permissions are correct.

## Inspect records

After successful `psql` login:

```sql
\\l
\\c postgres
\\dn
\\dt
```

Discover actual tables:

```sql
SELECT table_schema, table_name
FROM information_schema.tables
WHERE table_type = 'BASE TABLE'
  AND table_schema NOT IN ('pg_catalog', 'information_schema')
ORDER BY table_schema, table_name;
```

Then query a real table name:

```sql
SELECT * FROM actual_table_name LIMIT 100;
```

The actual TaskBoard table names have not yet been confirmed.

## Credential safety

A database password was shared in the chat during troubleshooting. Rotate the RDS master password immediately, update the application secret store, and do not reuse the exposed password. Prefer a dedicated least-privilege application database user instead of using the RDS master account from the application.

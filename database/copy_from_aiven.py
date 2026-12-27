"""Copy your real data from Aiven (MySQL) into Supabase. Run supabase.sql first.

WARNING: this REPLACES everything in the Supabase tables, including the sample data.

  pip install pymysql psycopg2-binary
  set AIVEN_HOST, AIVEN_PORT, AIVEN_USER, AIVEN_PASS, AIVEN_DB
  set SUPABASE_URL to the Session pooler connection string (port 5432)
  python database/copy_from_aiven.py
"""
import os
import pymysql
import psycopg2

TABLES = ["users", "categories", "products", "cart", "wishlist", "orders", "order_items", "admin", "reviews", "site_settings"]

src = pymysql.connect(
    host=os.environ["AIVEN_HOST"], port=int(os.environ["AIVEN_PORT"]),
    user=os.environ["AIVEN_USER"], password=os.environ["AIVEN_PASS"],
    database=os.environ["AIVEN_DB"], charset="utf8mb4",
    ssl={"check_hostname": False} if os.environ.get("AIVEN_SSL", "1") == "1" else None,
)
dst = psycopg2.connect(os.environ["SUPABASE_URL"])
dst.set_client_encoding("UTF8")

with dst, dst.cursor() as out, src.cursor() as inp:  # one transaction: all or nothing
    out.execute("TRUNCATE " + ", ".join(TABLES) + " RESTART IDENTITY CASCADE")
    for table in TABLES:
        inp.execute(f"SELECT * FROM `{table}`")
        cols = [c[0] for c in inp.description]
        rows = inp.fetchall()
        if rows:
            # keep original timestamps and ids
            sql = f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({', '.join(['%s'] * len(cols))})"
            out.executemany(sql, rows)
        if table != "site_settings":
          out.execute(
            f"SELECT setval(pg_get_serial_sequence('{table}', 'id'), "
            f"COALESCE(MAX(id), 0) + 1, false) FROM {table}"
        )
        print(f"{table}: {len(rows)} rows")
print("Done.")

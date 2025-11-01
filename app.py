from flask import Flask, render_template, jsonify, request
import sqlite3

app = Flask(__name__)

DB_FILE = "app.db"  

def get_conn():
    conn = sqlite3.connect(DB_FILE)
    conn.row_factory = sqlite3.Row
    return conn

# Home page (static HTML will call /api/districts etc)
@app.route("/")
def home():
    return render_template("index.html")

# API -> list of distinct districts
@app.route("/api/districts")
def api_districts():
    conn = get_conn()
    cur = conn.cursor()
    cur.execute("SELECT DISTINCT district_name FROM mgnrega_data ORDER BY district_name;")
    rows = cur.fetchall()
    conn.close()

    districts = [r["district_name"] for r in rows]
    return jsonify(districts)

# API -> timeseries for a district
@app.route("/api/district/<path:district>")
def api_district(district):
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("""
        SELECT year_month, total_workers, persondays, total_households_worked, wages_rs_in_lakhs
        FROM mgnrega_data
        WHERE lower(district_name) = lower(?)
        ORDER BY year_month
        LIMIT 1000;
    """, (district,))
    rows = cur.fetchall()
    conn.close()
    out = []
    for r in rows:
        ym = r["year_month"] if "year_month" in r.keys() else ""
        out.append({
            "year_month": ym,
            "workers": r["total_workers"] if r["total_workers"] is not None else 0,
            "persondays": r["persondays"] if r["persondays"] is not None else 0,
            "households": r["total_households_worked"] if r["total_households_worked"] is not None else 0,
            "wages_lakhs": r["wages_rs_in_lakhs"] if r["wages_rs_in_lakhs"] is not None else 0
        })
    return jsonify(out)

@app.route("/district/<path:name>")
def district_view(name):
    
    resp = api_district(name)
    timeseries = resp.get_json()
    return render_template("district.html", district=name, rows=timeseries)


import os

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)


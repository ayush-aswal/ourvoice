import requests
import sqlite3
import json


# === Use your API URL and key
API_URL = "https://api.data.gov.in/resource/ee03643a-ee4c-48c2-ac30-9f2ff26ab722"
API_KEY = "579b464db66ec23bdd000001b62094bce61b4a2978dc3af88b730ed0"

def fetch_and_store_data(limit=1000, only_uttarakhand=False):
    params = {
        "api-key": API_KEY,
        "format": "json",
        "limit": limit
    }
    # If you want only Uttarakhand records, uncomment next line:
    # params["filters[state_name]"] = "Uttarakhand" beacuse i am from uttarkhand

    print("Requesting API...")
    r = requests.get(API_URL, params=params, timeout=30)
    print("Status:", r.status_code)
    if r.status_code != 200:
        print("Error fetching API:", r.text)
        return

    payload = r.json()
    records = payload.get("records", [])
    print(f"Fetched {len(records)} records")

    conn = sqlite3.connect("app.db")
    cur = conn.cursor()

    # create flexible table for MGNREGA performance
    cur.execute("""
        CREATE TABLE IF NOT EXISTS mgnrega_data (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            state_name TEXT,
            district_name TEXT,
            year_month TEXT,
            total_jobcards INTEGER,
            total_workers INTEGER,
            persondays REAL,
            total_households_worked INTEGER,
            wages_rs_in_lakhs REAL,
            total_exp_rs_in_lakhs REAL,
            raw_json TEXT
        )
    """)

    cur.execute("DELETE FROM mgnrega_data")

    for rec in records:
        state = rec.get("state_name") or rec.get("state") or ""
        district = rec.get("district_name") or rec.get("district") or ""
        # try common month/year fields
        year_month = rec.get("month") or rec.get("month_year") or rec.get("fin_year") or ""
        total_jobcards = rec.get("total_no__of_jobcards_issued") or rec.get("total_no__of_jobcards") or 0
        total_workers = rec.get("total_no__of_workers") or rec.get("total_individuals_worked") or 0
        persondays = rec.get("persondays_of_central_liability_so_far") or rec.get("persondays") or 0
        total_households_worked = rec.get("total_households_worked") or 0
        wages = rec.get("wages_rs__in_lakhs_") or rec.get("wages_rs__in_lakhs") or 0
        exp_rs = rec.get("total_exp_rs__in_lakhs__") or rec.get("total_exp_rs__in_lakhs") or 0

        raw = json.dumps(rec, ensure_ascii=False)
        cur.execute("""
            INSERT INTO mgnrega_data
            (state_name, district_name, year_month, total_jobcards, total_workers,
             persondays, total_households_worked, wages_rs_in_lakhs, total_exp_rs_in_lakhs, raw_json)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """, (state, district, year_month, total_jobcards, total_workers, persondays,
              total_households_worked, wages, exp_rs, raw))

    conn.commit()
    conn.close()
    print("✅ MGNREGA data saved to app.db")

if __name__ == "__main__":
    fetch_and_store_data()

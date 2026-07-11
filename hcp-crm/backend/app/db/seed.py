from app.db.session import Base, engine, SessionLocal
from app.db.models import HCP

def run():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    if db.query(HCP).count() == 0:
        db.add_all([
            HCP(name="Dr. Anjali Sharma", specialty="Cardiology", location="Mumbai", email="anjali@example.com"),
            HCP(name="Dr. Ravi Kumar", specialty="Endocrinology", location="Delhi", email="ravi@example.com"),
            HCP(name="Dr. Meera Iyer", specialty="Oncology", location="Bengaluru", email="meera@example.com"),
            HCP(name="Dr. Arjun Patel", specialty="Neurology", location="Ahmedabad", email="arjun@example.com"),
        ])
        db.commit()
        print("Seeded HCPs.")
    else:
        print("HCPs already present.")
    db.close()

if __name__ == "__main__":
    run()

import json
from pathlib import Path

from sqlalchemy import insert, select

from . import db
from .catalog import CATALOG, PATHS, QUIZ
from .lessons import WORKED_LESSONS


def seed():
    with db.Session.begin() as session:
        if not session.scalar(select(db.visualizations.c.id).limit(1)):
            visualizers = json.loads(
                Path(__file__).with_name("visualizers.json").read_text()
            )
            session.execute(
                insert(db.visualizations),
                [dict(slug=item["id"], configuration=item) for item in visualizers],
            )
        if session.scalar(select(db.subjects.c.id).limit(1)) is not None:
            return
        topics = {}
        for position, subject in enumerate(CATALOG):
            subject_id = session.execute(
                insert(db.subjects).values(name=subject["name"], position=position)
            ).inserted_primary_key[0]
            for index, topic in enumerate(subject["topics"]):
                topic_id = session.execute(
                    insert(db.topics).values(
                        subject_id=subject_id,
                        slug=topic["id"],
                        title=topic["title"],
                        summary=topic["summary"],
                        position=index,
                    )
                ).inserted_primary_key[0]
                topics[topic["id"]] = topic_id
                session.execute(
                    insert(db.lessons).values(
                        topic_id=topic_id,
                        content=WORKED_LESSONS.get(topic["id"], topic["summary"]),
                    )
                )
        quiz_id = session.execute(
            insert(db.quizzes).values(name="Core computer science")
        ).inserted_primary_key[0]
        session.execute(
            insert(db.questions),
            [dict(quiz_id=quiz_id, slug=q["id"], content=q) for q in QUIZ],
        )
        for name, sequence in PATHS.items():
            path = session.execute(
                insert(db.roadmaps).values(name=name)
            ).inserted_primary_key[0]
            session.execute(
                insert(db.modules),
                [
                    dict(roadmap_id=path, topic_id=topics[slug], position=i)
                    for i, slug in enumerate(sequence)
                ],
            )

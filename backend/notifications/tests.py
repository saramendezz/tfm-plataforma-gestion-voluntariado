import pytest
from rest_framework.test import APIClient

from matching.tests import (  # noqa: F401
    client_for,
    first_aid,
    make_need,
    make_org,
    make_volunteer,
    postal_codes,
)
from notifications.models import Notification


def accept(volunteer, need):
    return client_for(volunteer.user).post(f"/api/needs/{need.id}/accept/")


def messages(user):
    return [n.message for n in Notification.objects.filter(user=user).order_by("id")]


@pytest.fixture
def scene(db, postal_codes, first_aid):
    org = make_org()
    need = make_need(org, skills=[first_aid])
    ana = make_volunteer("ana", skills=[first_aid])
    return org, need, ana


def test_accept_notifies_organization(scene):
    org, need, ana = scene
    assert accept(ana, need).status_code == 201
    note = Notification.objects.get(user=org.user)
    assert "ana" in note.message
    assert note.link == f"/necesidades/{need.id}/voluntarios"
    assert not Notification.objects.filter(user=ana.user).exists()


def test_withdraw_notifies_organization(scene):
    org, need, ana = scene
    pid = accept(ana, need).data["id"]
    r = client_for(ana.user).post(f"/api/participations/{pid}/withdraw/")
    assert r.status_code == 200
    assert "retirado" in messages(org.user)[-1]


def test_removal_notifies_volunteer(scene):
    org, need, ana = scene
    pid = accept(ana, need).data["id"]
    r = client_for(org.user).post(f"/api/participations/{pid}/remove/")
    assert r.status_code == 200
    assert "ha retirado tu participación" in messages(ana.user)[0]


def test_details_update_notifies_only_confirmed_volunteers(scene, first_aid):
    org, need, ana = scene
    luis = make_volunteer("luis", skills=[first_aid])
    accept(ana, need)
    client = client_for(org.user)

    client.patch(f"/api/needs/{need.id}/", {"title": "Otro título"}, format="json")
    assert messages(ana.user) == []

    body = {"meeting_point": "Plaza Nueva 3"}
    assert client.patch(f"/api/needs/{need.id}/", body, format="json").status_code == 200
    assert len(messages(ana.user)) == 1
    assert "lugar de encuentro" in messages(ana.user)[0]
    assert messages(luis.user) == []

    client.patch(f"/api/needs/{need.id}/", body, format="json")
    assert len(messages(ana.user)) == 1


def test_closing_notifies_confirmed_volunteers(scene):
    org, need, ana = scene
    accept(ana, need)
    r = client_for(org.user).post(f"/api/needs/{need.id}/close/")
    assert r.status_code == 200
    assert "cerrado" in messages(ana.user)[0]


def test_notifications_api_lists_marks_read_and_isolates(scene):
    org, need, ana = scene
    accept(ana, need)
    org_client = client_for(org.user)

    r = org_client.get("/api/notifications/")
    assert r.status_code == 200
    assert r.data["unread"] == 1
    assert len(r.data["items"]) == 1
    assert client_for(ana.user).get("/api/notifications/").data == {"unread": 0, "items": []}

    assert org_client.post("/api/notifications/read/").status_code == 200
    r = org_client.get("/api/notifications/")
    assert r.data["unread"] == 0
    assert r.data["items"][0]["is_read"] is True


def test_notifications_require_authentication(db):
    assert APIClient().get("/api/notifications/").status_code == 401
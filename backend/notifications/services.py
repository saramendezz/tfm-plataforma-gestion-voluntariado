from .models import Notification


def notify(user, message, link=""):
    """Único punto de entrada para avisar a un usuario."""
    return Notification.objects.create(user=user, message=message[:255], link=link)


def notify_confirmed(need, message):
    """Avisa a los voluntarios con participación confirmada en la necesidad."""
    users = [
        p.volunteer.user
        for p in need.participations.filter(status="confirmed").select_related(
            "volunteer__user"
        )
    ]
    Notification.objects.bulk_create(
        [
            Notification(user=u, message=message[:255], link="/mis-participaciones")
            for u in users
        ]
    )
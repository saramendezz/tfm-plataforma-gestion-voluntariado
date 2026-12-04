from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification


class NotificationListView(APIView):
    def get(self, request):
        own = Notification.objects.filter(user=request.user)
        return Response(
            {
                "unread": own.filter(is_read=False).count(),
                "items": [
                    {
                        "id": n.id,
                        "message": n.message,
                        "link": n.link,
                        "is_read": n.is_read,
                        "created_at": n.created_at,
                    }
                    for n in own[:30]
                ],
            }
        )


class MarkReadView(APIView):
    def post(self, request):
        Notification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({"unread": 0})
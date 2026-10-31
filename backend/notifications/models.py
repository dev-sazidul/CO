import uuid
from django.db import models
from django.conf import settings

class Notification(models.Model):
    TYPES = (
        ('PURCHASE', 'Purchase Update'),
        ('REDEMPTION', 'Redemption Update'),
        ('BALANCE', 'Balance Adjustment'),
        ('SECURITY', 'Security Alert'),
        ('SYSTEM', 'System Announcement'),
    )

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=255)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=TYPES, default='SYSTEM')
    is_read = models.BooleanField(default=False)
    link = models.CharField(max_length=255, blank=True, default='')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.user.email} - {self.title}"

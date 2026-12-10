from django.core.exceptions import ValidationError


MAX_IMAGE_UPLOAD_SIZE = 4 * 1024 * 1024


def validate_image_size(image):
    if image.size > MAX_IMAGE_UPLOAD_SIZE:
        raise ValidationError(
            "Ukuran gambar maksimal 4 MB.",
            code="max_image_size",
        )

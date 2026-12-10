import logging

from django.db import models, transaction
from django.db.models.signals import post_delete, post_save, pre_save

from .models import Berita, Layanan, Pengurus, Profil


logger = logging.getLogger(__name__)
IMAGE_MODELS = (Profil, Pengurus, Layanan, Berita)


def _delete_if_unreferenced(storage, name):
    def delete_file():
        for model in IMAGE_MODELS:
            for field in model._meta.concrete_fields:
                if (
                    isinstance(field, models.ImageField)
                    and model._default_manager.filter(
                        **{field.name: name}
                    ).exists()
                ):
                    return

        try:
            storage.delete(name)
        except OSError:
            logger.exception("Could not remove unused media file %s", name)

    transaction.on_commit(delete_file)


def _remember_replaced_files(sender, instance, **kwargs):
    replaced = {}
    if instance.pk:
        previous = sender._default_manager.filter(pk=instance.pk).first()
        if previous is not None:
            for field in sender._meta.concrete_fields:
                if not isinstance(field, models.ImageField):
                    continue

                old_file = getattr(previous, field.name)
                new_file = getattr(instance, field.name)
                if old_file and (
                    not new_file
                    or not getattr(new_file, "_committed", True)
                    or old_file.name != new_file.name
                ):
                    replaced[field.name] = old_file

    instance._replaced_image_files = replaced


def _remove_replaced_files(sender, instance, **kwargs):
    for field_name, old_file in getattr(
        instance,
        "_replaced_image_files",
        {},
    ).items():
        _delete_if_unreferenced(
            old_file.storage,
            old_file.name,
        )

    instance._replaced_image_files = {}


def _remove_deleted_files(sender, instance, **kwargs):
    for field in sender._meta.concrete_fields:
        if not isinstance(field, models.ImageField):
            continue

        image = getattr(instance, field.name)
        if image:
            _delete_if_unreferenced(
                image.storage,
                image.name,
            )


for model in IMAGE_MODELS:
    pre_save.connect(
        _remember_replaced_files,
        sender=model,
        dispatch_uid=f"website.remember_replaced_images.{model.__name__}",
    )
    post_save.connect(
        _remove_replaced_files,
        sender=model,
        dispatch_uid=f"website.remove_replaced_images.{model.__name__}",
    )
    post_delete.connect(
        _remove_deleted_files,
        sender=model,
        dispatch_uid=f"website.remove_deleted_images.{model.__name__}",
    )

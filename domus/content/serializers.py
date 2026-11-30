from django.db import transaction
from rest_framework import serializers

from .models import (
    BlogPost,
    BlogPostTranslation,
    MenuItem,
    MenuItemTranslation,
    Page,
    PageTranslation,
)


class LocalizedReadSerializer(serializers.ModelSerializer):
    translation_field_map = {}

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")
        if not request or request.query_params.get("language") != "fr":
            return data
        translation = next(
            (item for item in instance.translations.all() if item.language == "fr"),
            None,
        )
        if translation:
            for output_field, translation_field in self.translation_field_map.items():
                value = getattr(translation, translation_field)
                if value:
                    data[output_field] = value
            data["language"] = "fr"
        return data


class BlogPostSerializer(LocalizedReadSerializer):
    translation_field_map = {
        "title": "title",
        "slug": "slug",
        "content": "content",
        "meta_title": "meta_title",
        "meta_description": "meta_description",
        "canonical_url": "canonical_url",
    }

    class Meta:
        model = BlogPost
        fields = [
            "title", "slug", "content", "image", "created_at", "updated_at",
            "meta_title", "meta_description", "canonical_url",
        ]
        read_only_fields = fields


class PageSerializer(LocalizedReadSerializer):
    translation_field_map = {
        "title": "title",
        "slug": "slug",
        "body": "body",
        "meta_title": "meta_title",
        "meta_description": "meta_description",
        "canonical_url": "canonical_url",
    }

    class Meta:
        model = Page
        fields = [
            "title", "slug", "body", "created_at", "updated_at",
            "meta_title", "meta_description", "canonical_url",
        ]
        read_only_fields = fields


class MenuItemSerializer(serializers.ModelSerializer):
    page_slug = serializers.SlugRelatedField(
        source="page",
        slug_field="slug",
        read_only=True,
        allow_null=True,
    )

    class Meta:
        model = MenuItem
        fields = ["id", "slug", "name", "url", "page_slug", "order"]
        read_only_fields = fields

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")
        if not request or request.query_params.get("language") != "fr":
            return data
        translation = next(
            (item for item in instance.translations.all() if item.language == "fr"),
            None,
        )
        if translation:
            data["name"] = translation.name or data["name"]
            data["url"] = translation.url or data["url"]
        if instance.page_id:
            page_translation = next(
                (item for item in instance.page.translations.all() if item.language == "fr"),
                None,
            )
            if page_translation:
                data["page_slug"] = page_translation.slug
        return data


class PageTranslationSerializer(serializers.ModelSerializer):
    class Meta:
        model = PageTranslation
        fields = [
            "language", "title", "slug", "body", "meta_title",
            "meta_description", "canonical_url",
        ]
        validators = []


class BlogPostTranslationSerializer(serializers.ModelSerializer):
    class Meta:
        model = BlogPostTranslation
        fields = [
            "language", "title", "slug", "content", "meta_title",
            "meta_description", "canonical_url",
        ]
        validators = []


class MenuItemTranslationSerializer(serializers.ModelSerializer):
    class Meta:
        model = MenuItemTranslation
        fields = ["language", "name", "url"]
        validators = []


class StaffContentSerializer(serializers.ModelSerializer):
    translation_model = None
    translation_serializer = None
    translation_parent_field = ""

    def get_translations(self, instance):
        serializer = self.translation_serializer(instance.translations.all(), many=True)
        return serializer.data

    @staticmethod
    def save_translations(instance, translations, model, parent_field):
        model.objects.filter(**{parent_field: instance}).exclude(
            language__in=[translation["language"] for translation in translations]
        ).delete()
        for translation in translations:
            model.objects.update_or_create(
                **{
                    parent_field: instance,
                    "language": translation["language"],
                },
                defaults={
                    key: value
                    for key, value in translation.items()
                    if key != "language"
                },
            )

    def create(self, validated_data):
        translations = validated_data.pop("translations", [])
        with transaction.atomic():
            instance = super().create(validated_data)
            self.save_translations(
                instance,
                translations,
                self.translation_model,
                self.translation_parent_field,
            )
        return instance

    def update(self, instance, validated_data):
        translations = validated_data.pop("translations", None)
        with transaction.atomic():
            instance = super().update(instance, validated_data)
            if translations is not None:
                self.save_translations(
                    instance,
                    translations,
                    self.translation_model,
                    self.translation_parent_field,
                )
        return instance


class StaffPageSerializer(StaffContentSerializer):
    translations = PageTranslationSerializer(many=True, required=False)
    translation_model = PageTranslation
    translation_serializer = PageTranslationSerializer
    translation_parent_field = "page"

    class Meta:
        model = Page
        fields = [
            "id", "title", "slug", "body", "is_active", "created_at",
            "updated_at", "meta_title", "meta_description", "canonical_url",
            "translations",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class StaffBlogPostSerializer(StaffContentSerializer):
    translations = BlogPostTranslationSerializer(many=True, required=False)
    translation_model = BlogPostTranslation
    translation_serializer = BlogPostTranslationSerializer
    translation_parent_field = "post"

    class Meta:
        model = BlogPost
        fields = [
            "id", "title", "slug", "content", "image", "published",
            "created_at", "updated_at", "meta_title", "meta_description",
            "canonical_url", "translations",
        ]
        read_only_fields = ["id", "created_at", "updated_at"]


class StaffMenuItemSerializer(StaffContentSerializer):
    translations = MenuItemTranslationSerializer(many=True, required=False)
    translation_model = MenuItemTranslation
    translation_serializer = MenuItemTranslationSerializer
    translation_parent_field = "menu_item"

    class Meta:
        model = MenuItem
        fields = [
            "id", "slug", "name", "url", "page", "order", "is_visible",
            "translations",
        ]
        read_only_fields = ["id", "slug"]

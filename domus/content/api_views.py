from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, permissions, viewsets
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import BlogPost, MenuItem, Page
from .serializers import (
    BlogPostSerializer,
    MenuItemSerializer,
    PageSerializer,
    StaffBlogPostSerializer,
    StaffMenuItemSerializer,
    StaffPageSerializer,
)


class IsContentStaff(permissions.BasePermission):
    def has_permission(self, request, view):
        user = request.user
        return user.is_authenticated and (
            user.role in ("STAFF", "ADMIN") or user.is_superuser
        )


class LocalizedSlugLookupMixin:
    def get_object(self):
        queryset = self.filter_queryset(self.get_queryset())
        lookup_url_kwarg = self.lookup_url_kwarg or self.lookup_field
        requested_slug = self.kwargs[lookup_url_kwarg]
        queryset = queryset.filter(
            Q(**{self.lookup_field: requested_slug})
            | Q(translations__slug=requested_slug)
        ).distinct()
        instance = get_object_or_404(queryset)
        self.check_object_permissions(self.request, instance)
        return instance


class BlogPostListAPIView(generics.ListAPIView):
    queryset = BlogPost.objects.filter(published=True).prefetch_related(
        'translations'
    ).order_by('-created_at', '-pk')
    serializer_class = BlogPostSerializer
    permission_classes = [AllowAny]


class BlogPostDetailAPIView(LocalizedSlugLookupMixin, generics.RetrieveAPIView):
    queryset = BlogPost.objects.filter(published=True).prefetch_related(
        'translations'
    )
    serializer_class = BlogPostSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'

class PageListAPIView(generics.ListAPIView):
    queryset = Page.objects.filter(is_active=True).prefetch_related(
        'translations'
    ).order_by('title', 'pk')
    serializer_class = PageSerializer
    permission_classes = [AllowAny]


class PageDetailAPIView(LocalizedSlugLookupMixin, generics.RetrieveAPIView):
    queryset = Page.objects.filter(is_active=True).prefetch_related('translations')
    serializer_class = PageSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'

class MenuListAPIView(generics.ListAPIView):
    queryset = MenuItem.objects.filter(is_visible=True).select_related(
        'page'
    ).prefetch_related('translations', 'page__translations').order_by('order', 'pk')
    serializer_class = MenuItemSerializer
    permission_classes = [AllowAny]


class StaffContentDashboardAPIView(APIView):
    permission_classes = [IsContentStaff]

    def get(self, request):
        return Response({
            "pages": Page.objects.count(),
            "published_pages": Page.objects.filter(is_active=True).count(),
            "blog_posts": BlogPost.objects.count(),
            "published_blog_posts": BlogPost.objects.filter(published=True).count(),
            "menu_items": MenuItem.objects.count(),
        })


class StaffPageViewSet(viewsets.ModelViewSet):
    queryset = Page.objects.all().prefetch_related('translations').order_by('-updated_at', '-pk')
    serializer_class = StaffPageSerializer
    permission_classes = [IsContentStaff]
    search_fields = ['title', 'slug']
    ordering_fields = ['title', 'updated_at', 'created_at']
    ordering = ['-updated_at', '-pk']


class StaffBlogPostViewSet(viewsets.ModelViewSet):
    queryset = BlogPost.objects.all().prefetch_related('translations').order_by('-updated_at', '-pk')
    serializer_class = StaffBlogPostSerializer
    permission_classes = [IsContentStaff]
    search_fields = ['title', 'slug']
    ordering_fields = ['title', 'updated_at', 'created_at']
    ordering = ['-updated_at', '-pk']


class StaffMenuItemViewSet(viewsets.ModelViewSet):
    queryset = MenuItem.objects.all().select_related('page').prefetch_related(
        'translations'
    ).order_by('order', 'pk')
    serializer_class = StaffMenuItemSerializer
    permission_classes = [IsContentStaff]

    
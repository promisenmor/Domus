from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .api_views import (
    BlogPostDetailAPIView,
    BlogPostListAPIView,
    MenuListAPIView,
    PageDetailAPIView,
    PageListAPIView,
    StaffBlogPostViewSet,
    StaffContentDashboardAPIView,
    StaffMenuItemViewSet,
    StaffPageViewSet,
)

staff_router = DefaultRouter()
staff_router.register('pages', StaffPageViewSet, basename='staff-content-page')
staff_router.register('blog-posts', StaffBlogPostViewSet, basename='staff-content-blog-post')
staff_router.register('menus', StaffMenuItemViewSet, basename='staff-content-menu')

urlpatterns = [
    path('api/blog-posts/', BlogPostListAPIView.as_view(), name='blog-posts-api'),
    path('api/blog-posts/<slug:slug>/', BlogPostDetailAPIView.as_view(), name='blog-post-detail-api'),
    path('api/pages/', PageListAPIView.as_view(), name='pages-api'),
    path('api/pages/<slug:slug>/', PageDetailAPIView.as_view(), name='page-detail-api'),
    path('api/menus/', MenuListAPIView.as_view(), name='menus-api'),
    path('api/staff/content/dashboard/', StaffContentDashboardAPIView.as_view(), name='staff-content-dashboard-api'),
    path('api/staff/content/', include(staff_router.urls)),
]
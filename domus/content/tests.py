from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APITestCase

from account.models import User
from listings.models import Property
from .models import BlogPost, BlogPostTranslation, MenuItem, MenuItemTranslation, Page, PageTranslation


class PublicContentAPITests(TestCase):
    def test_public_page_api_includes_seo_and_hides_inactive_pages(self):
        page = Page.objects.create(
            title='About Domus',
            body='<p>About us</p>',
            meta_title='About',
            meta_description='Information about Domus.',
            canonical_url='https://example.com/about/',
        )
        Page.objects.create(title='Private Page', body='Not public', is_active=False)

        list_response = self.client.get(reverse('pages-api'))
        detail_response = self.client.get(
            reverse('page-detail-api', kwargs={'slug': page.slug})
        )
        hidden_response = self.client.get('/api/pages/private-page/')

        self.assertEqual(list_response.status_code, 200)
        self.assertEqual(len(list_response.data['results']), 1)
        self.assertEqual(detail_response.status_code, 200)
        self.assertEqual(detail_response.data['meta_title'], 'About')
        self.assertEqual(detail_response.data['meta_description'], 'Information about Domus.')
        self.assertEqual(hidden_response.status_code, 404)

    def test_blog_api_hides_unpublished_posts_and_exposes_detail(self):
        post = BlogPost.objects.create(
            title='CMS Release',
            content='<p>News</p>',
            meta_title='Release',
            meta_description='Latest release news.',
        )
        BlogPost.objects.create(
            title='Unpublished Post',
            content='Draft',
            published=False,
        )

        list_response = self.client.get(reverse('blog-posts-api'))
        detail_response = self.client.get(
            reverse('blog-post-detail-api', kwargs={'slug': post.slug})
        )
        hidden_response = self.client.get('/api/blog-posts/unpublished-post/')

        self.assertEqual(list_response.status_code, 200)
        self.assertEqual(len(list_response.data['results']), 1)
        self.assertEqual(detail_response.status_code, 200)
        self.assertEqual(detail_response.data['meta_title'], 'Release')
        self.assertEqual(hidden_response.status_code, 404)

    def test_menu_api_only_returns_visible_items_in_order(self):
        page = Page.objects.create(title='Menu Destination', body='Page')
        MenuItem.objects.create(name='Second', url='/second/', order=2)
        MenuItem.objects.create(name='First', url='/first/', order=1)
        MenuItem.objects.create(name='Page link', page=page, order=3)
        MenuItem.objects.create(
            name='Hidden',
            url='/hidden/',
            order=0,
            is_visible=False,
        )

        response = self.client.get(reverse('menus-api'))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            [item['name'] for item in response.data['results']],
            ['First', 'Second', 'Page link'],
        )
        self.assertEqual(response.data['results'][2]['page_slug'], page.slug)

    def test_generated_slugs_are_unique_for_duplicate_or_untransliterable_titles(self):
        first = Page.objects.create(title='About Us', body='First')
        second = Page.objects.create(title='About Us', body='Second')
        unicode_title = Page.objects.create(title='東京', body='Tokyo')

        self.assertEqual(first.slug, 'about-us')
        self.assertEqual(second.slug, 'about-us-2')
        self.assertEqual(unicode_title.slug, 'page')


class SitemapAndRobotsTests(TestCase):
    def test_robots_txt_advertises_sitemap(self):
        response = self.client.get(reverse('robots-txt'))

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response['Content-Type'], 'text/plain')
        self.assertIn('Sitemap: http://testserver/sitemap.xml', response.content.decode())

    def test_sitemap_includes_published_properties_pages_and_posts(self):
        Page.objects.create(title='Public Page', body='Page content')
        BlogPost.objects.create(title='Public Post', content='Post content')
        Property.objects.create(
            title='Public Property',
            description='Published listing',
            price=100000,
            location='Lagos',
            status=Property.Status.PUBLISHED,
            is_published=True,
        )

        response = self.client.get(reverse('django.contrib.sitemaps.views.sitemaps'))

        self.assertEqual(response.status_code, 200)
        content = response.content.decode()
        self.assertIn('http://testserver/pages/public-page/', content)
        self.assertIn('http://testserver/blog/public-post/', content)
        self.assertIn('http://testserver/properties/public-property/', content)


class LocalizedContentAndStaffAPITests(APITestCase):
    def setUp(self):
        self.staff = User.objects.create_user(
            username='content-staff',
            password='strongpassword123',
            role='STAFF',
        )
        self.client_user = User.objects.create_user(
            username='content-client',
            password='strongpassword123',
            role='CLIENT',
        )

    def test_public_page_api_uses_french_translation_and_resolves_either_slug(self):
        page = Page.objects.create(title='About Domus', body='<p>About us</p>')
        translation = PageTranslation.objects.create(
            page=page,
            language='fr',
            title='À propos de Domus',
            body='<p>Notre histoire</p>',
        )

        translated = self.client.get(
            f'/api/pages/{translation.slug}/',
            {'language': 'fr'},
        )
        source_slug = self.client.get(
            f'/api/pages/{page.slug}/',
            {'language': 'fr'},
        )
        fallback = self.client.get(f'/api/pages/{page.slug}/')

        self.assertEqual(translated.status_code, status.HTTP_200_OK, translated.data)
        self.assertEqual(translated.data['title'], 'À propos de Domus')
        self.assertEqual(translated.data['slug'], translation.slug)
        self.assertEqual(source_slug.data['title'], 'À propos de Domus')
        self.assertEqual(fallback.data['title'], 'About Domus')
        unprefixed_translation_slug = self.client.get(
            f'/api/pages/{translation.slug}/'
        )
        self.assertEqual(unprefixed_translation_slug.data['title'], 'About Domus')

    def test_public_blog_api_and_menu_api_return_french_translations(self):
        post = BlogPost.objects.create(
            title='Welcome home',
            content='<p>Welcome</p>',
        )
        post_translation = BlogPostTranslation.objects.create(
            post=post,
            language='fr',
            title='Bienvenue chez vous',
            content='<p>Bienvenue</p>',
        )
        page = Page.objects.create(title='Services', body='Services')
        page_translation = PageTranslation.objects.create(
            page=page,
            language='fr',
            title='Nos services',
            body='Services',
        )
        menu = MenuItem.objects.create(name='Services', page=page)
        MenuItemTranslation.objects.create(
            menu_item=menu,
            language='fr',
            name='Nos services',
        )

        post_response = self.client.get(
            f'/api/blog-posts/{post_translation.slug}/',
            {'language': 'fr'},
        )
        menu_response = self.client.get('/api/menus/', {'language': 'fr'})

        self.assertEqual(post_response.status_code, status.HTTP_200_OK, post_response.data)
        self.assertEqual(post_response.data['title'], 'Bienvenue chez vous')
        self.assertEqual(menu_response.data['results'][0]['name'], 'Nos services')
        self.assertEqual(menu_response.data['results'][0]['page_slug'], page_translation.slug)

    def test_staff_api_creates_and_updates_localized_pages_and_rejects_clients(self):
        self.client.force_authenticate(user=self.client_user)
        forbidden = self.client.get('/api/staff/content/pages/')
        self.assertEqual(forbidden.status_code, status.HTTP_403_FORBIDDEN)

        self.client.force_authenticate(user=self.staff)
        created = self.client.post('/api/staff/content/pages/', {
            'title': 'About',
            'body': '<p>English copy</p>',
            'is_active': True,
            'translations': [{
                'language': 'fr',
                'title': 'À propos',
                'body': '<p>Texte français</p>',
            }],
        }, format='json')

        self.assertEqual(created.status_code, status.HTTP_201_CREATED, created.data)
        self.assertEqual(created.data['translations'][0]['slug'], 'a-propos')
        page_id = created.data['id']
        updated = self.client.patch(
            f'/api/staff/content/pages/{page_id}/',
            {'translations': [{
                'language': 'fr',
                'title': 'À propos de Domus',
                'slug': 'a-propos-de-domus',
                'body': '<p>Texte actualisé</p>',
            }]},
            format='json',
        )

        self.assertEqual(updated.status_code, status.HTTP_200_OK, updated.data)
        self.assertEqual(updated.data['translations'][0]['slug'], 'a-propos-de-domus')
        self.assertEqual(PageTranslation.objects.get(page_id=page_id).title, 'À propos de Domus')
        cleared = self.client.patch(
            f'/api/staff/content/pages/{page_id}/',
            {'translations': []},
            format='json',
        )
        self.assertEqual(cleared.status_code, status.HTTP_200_OK, cleared.data)
        self.assertFalse(PageTranslation.objects.filter(page_id=page_id).exists())

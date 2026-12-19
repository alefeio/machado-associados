// pages/index.tsx
import prisma from "../../lib/prisma";
import { loadPublicMenu } from "../lib/publicMenu";
import { setPrivateNoStore, setPublicContentCache } from "../lib/publicCache";
import { GetServerSideProps } from 'next';
import Head from 'next/head';
import HeroSlider from '../components/HeroSlider';
import WhatsAppButton from '../components/WhatsAppButton';
import Testimonials from '../components/Testimonials';
import FAQ from '../components/FAQ';
import Header from 'components/Header';
import { Menu as MenuComponent } from 'components/Menu';
import Hero from 'components/Hero';
import { Analytics } from "@vercel/analytics/next";
import type { HomePageProps } from "../types/index";
import { useState, useEffect } from 'react';
import { AiOutlineClose } from 'react-icons/ai';
import ParallaxBanner from 'components/ParallaxBanner';
import ServicesSection from 'components/ServicesSection';
import Footer from 'components/Footer';
import Projetos from 'components/Projetos';
import Equipe from 'components/Equipe';
import Structure from 'components/Structure';

type PublicPageProps = Pick<HomePageProps, "banners" | "menu" | "testimonials">;

export const getServerSideProps: GetServerSideProps<PublicPageProps> = async ({ res }) => {
    setPrivateNoStore(res);
    try {
        const [banners, menu, testimonials] = await Promise.all([
            prisma.banner.findMany(),
            loadPublicMenu(),
            prisma.testimonial.findMany({ orderBy: { createdAt: "desc" } }),
        ]);
        const mappedTestimonials = testimonials.map(t => ({ ...t, avatarUrl: t.avatarUrl ?? undefined }));
        const props = JSON.parse(JSON.stringify({ banners, menu, testimonials: mappedTestimonials }));
        setPublicContentCache(res);
        return { props };
    } catch (error) {
        console.error("Erro ao buscar dados públicos:", error);
        return { props: { banners: [], menu: null, testimonials: [] } };
    }
};

export default function Home({ banners, menu, testimonials }: PublicPageProps) {
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "LegalService", // Alterado de LocalBusiness para LegalService (ou Lawyer)
        "name": "Machado Advogados Associados",
        "image": "https://res.cloudinary.com/dpnexaukz/image/upload/v1761676888/dresses/zkpnvv4q8mmmoknbvhhc.png", // Manter ou alterar a URL da imagem se precisar
        "address": {
            "@type": "PostalAddress",
            "streetAddress": "Ed. Angra - Travessa São Pedro, 842, sala 301 - Batista Campos", // Endereço atualizado
            "addressLocality": "Belém",
            "addressRegion": "PA",
            "postalCode": "66030-465", // CEP de referência. Confirme o CEP correto para 2564.
            "addressCountry": "BR"
        },
        "url": "https://machadoeassociados.vercel.app/",
        "telephone": "+5591980354730", // Telefone atualizado
        "areaServed": [
            { "@type": "City", "name": "Belém" },
            { "@type": "State", "name": "Pará" }
        ],
        "priceRange": "$$", // Exemplo: indicando uma faixa de preço
        "sameAs": [
            "https://www.instagram.com/machadoadvassociados/", // Sugestão baseada em busca, verificar a URL exata
            // "https://www.linkedin.com/company/machadoadvogadosassociados"
        ],
        "description": "Escritório de advocacia em Belém, PA. Especializado em Direito do Consumidor, Direito Trabalhista e Assessoria Jurídica Empresarial."
    };

    const [showExitModal, setShowExitModal] = useState(false);

    return (
        <>
            <Head>
                {/* Title SEO */}
                <title>
                    Machado Advogados Associados | Escritório de Advocacia em Belém-PA
                </title>

                {/* Meta Description – AJUSTADA */}
                <meta
                    name="description"
                    content="A Machado Advogados Associados oferece assessoria jurídica moderna, estratégica e segura em Belém-PA. Atuação em Direito Civil e Contratual, Direito do Consumidor, Empresarial, Imobiliário, Registral, Urbanístico e defesa dos Médicos Residentes."
                />

                {/* Robots */}
                <meta name="robots" content="index, follow, max-image-preview:large" />

                {/* Canonical */}
                <link
                    rel="canonical"
                    href="https://www.machadoeassociados.adv.br/"
                />

                {/* Keywords – apoio semântico */}
                <meta
                    name="keywords"
                    content="
                        Machado Advogados Associados,
                        escritório de advocacia em Belém,
                        advogado Belém PA,
                        direito civil e contratual,
                        direito do consumidor,
                        direito empresarial,
                        direito imobiliário,
                        direito registral,
                        direito urbanístico,
                        regularização fundiária,
                        médicos residentes
                        "
                />

                {/* Open Graph */}
                <meta property="og:locale" content="pt_BR" />
                <meta property="og:type" content="website" />
                <meta
                    property="og:title"
                    content="Machado Advogados Associados | Soluções Jurídicas Modernas e Estratégicas"
                />
                <meta
                    property="og:description"
                    content="Escritório de advocacia com atuação estratégica e personalizada, pautado na ética, excelência técnica e inovação. Soluções jurídicas eficientes para pessoas e empresas."
                />
                <meta
                    property="og:url"
                    content="https://www.machadoeassociados.adv.br/"
                />
                <meta
                    property="og:image"
                    content="https://res.cloudinary.com/dpnexaukz/image/upload/v1761676888/dresses/zkpnvv4q8mmmoknbvhhc.png"
                />
                <meta property="og:image:alt" content="Machado Advogados Associados" />

                {/* Twitter */}
                <meta name="twitter:card" content="summary_large_image" />
                <meta
                    name="twitter:title"
                    content="Machado Advogados Associados"
                />
                <meta
                    name="twitter:description"
                    content="Assessoria jurídica moderna e estratégica em Direito Civil, Consumidor, Empresarial e Imobiliário em Belém-PA."
                />
                <meta
                    name="twitter:image"
                    content="https://res.cloudinary.com/dpnexaukz/image/upload/v1761676888/dresses/zkpnvv4q8mmmoknbvhhc.png"
                />

                {/* Theme */}
                <meta name="theme-color" content="#0f172a" />

                {/* Fonts */}
                <link
                    href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap"
                    rel="stylesheet"
                />
                <link
                    href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;600;700&display=swap"
                    rel="stylesheet"
                />
            </Head>

            <div className="min-h-screen">
                <Analytics />
                {/* O componente espera menuData={...}, e a prop 'menu' já tem essa estrutura */}
                <MenuComponent menuData={menu} />
                <HeroSlider banners={banners} />
                <main className="max-w-full mx-auto">
                    <Hero />
                    <Testimonials testimonials={testimonials} />
                    <Footer menuData={menu} />
                </main>
                <WhatsAppButton />
            </div>

            {/* Modal de Saída */}
            {showExitModal && (
                <div
                    className="fixed inset-0 z-[110] flex items-center justify-center bg-black bg-opacity-70 backdrop-blur-sm"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) {
                            setShowExitModal(false);
                        }
                    }}
                >
                    <div
                        className="bg-primary-dark relative rounded-lg shadow-xl p-6 m-4 max-w-lg w-full transform transition-all duration-300 scale-100"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Botão de fechar */}
                        <button
                            onClick={() => setShowExitModal(false)}
                            className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 transition-colors"
                            aria-label="Fechar"
                        >
                            <AiOutlineClose size={24} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
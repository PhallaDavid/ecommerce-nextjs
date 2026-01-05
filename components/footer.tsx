"use client";

import React from "react";
import Link from "next/link";
import {
  Facebook,
  Twitter,
  Instagram,
  Youtube,
  Mail,
  Phone,
  MapPin,
  CreditCard,
  Shield,
  Truck,
  RotateCcw,
  Heart,
} from "lucide-react";
import { useTranslation } from "@/contexts/TranslationContext";

export function Footer() {
  const { t } = useTranslation();
  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="space-y-3 sm:space-y-4">
            <div className="flex items-center space-x-2">
              <span className="text-xl sm:text-2xl font-bold text-primary">R4kie</span>
            </div>
            <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">
              {t("companyDescription")}
            </p>
            <div className="flex space-x-4">
              <a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Twitter"
              >
                <Twitter className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="h-5 w-5" />
              </a>
              <a
                href="#"
                className="text-gray-400 hover:text-white transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-semibold">{t("quickLinks")}</h3>
            <ul className="space-y-1.5 sm:space-y-2">
              <li>
                <Link href="/" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("home")}
                </Link>
              </li>
              <li>
                <Link href="/products" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("products")}
                </Link>
              </li>
              <li>
                <Link href="/categories" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("categories")}
                </Link>
              </li>
              <li>
                <Link href="/new-arrivals" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("newArrivals")}
                </Link>
              </li>
              <li>
                <Link href="/about" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("about")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-semibold">{t("customerService")}</h3>
            <ul className="space-y-1.5 sm:space-y-2">
              <li>
                <Link href="/contact" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("contactUs")}
                </Link>
              </li>
              <li>
                <Link href="/shipping" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("shippingInfo")}
                </Link>
              </li>
              <li>
                <Link href="/returns" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("returnsExchanges")}
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("faq")}
                </Link>
              </li>
              <li>
                <Link href="/size-guide" className="text-gray-300 hover:text-white transition-colors text-xs sm:text-sm">
                  {t("sizeGuide")}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-3 sm:space-y-4">
            <h3 className="text-base sm:text-lg font-semibold">{t("contactInfo")}</h3>
            <div className="space-y-2 sm:space-y-3">
              <div className="flex items-start space-x-2 sm:space-x-3">
                <MapPin className="h-4 w-4 sm:h-5 sm:w-5 text-primary mt-0.5 flex-shrink-0" />
                <div className="text-xs sm:text-sm text-gray-300">
                  <p>123 Commerce Street</p>
                  <p>Business District</p>
                  <p>City, State 12345</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Phone className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                <span className="text-xs sm:text-sm text-gray-300">+1 (555) 123-4567</span>
              </div>
              <div className="flex items-center space-x-2 sm:space-x-3">
                <Mail className="h-4 w-4 sm:h-5 sm:w-5 text-primary flex-shrink-0" />
                <span className="text-xs sm:text-sm text-gray-300 break-all">support@r4kie.com</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Payment Methods & Features */}
      <div className="border-t border-gray-800">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Accepted Payment Methods */}
            <div className="space-y-3 sm:space-y-4">
              <h3 className="text-base sm:text-lg font-semibold flex items-center space-x-2">
                <CreditCard className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                <span>{t("acceptedPaymentMethods")}</span>
              </h3>
              <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                {/* Visa */}
                <div className="bg-blue-600 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded text-xs sm:text-sm font-bold">
                  VISA
                </div>
                {/* Mastercard */}
                <div className="bg-red-600 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded text-xs sm:text-sm font-bold">
                  MC
                </div>
                {/* American Express */}
                <div className="bg-blue-500 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded text-xs sm:text-sm font-bold">
                  AMEX
                </div>
                {/* PayPal */}
                <div className="bg-blue-700 text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded text-xs sm:text-sm font-bold flex items-center space-x-1">
                  <span>Pay</span>
                  <span className="text-blue-300">Pal</span>
                </div>
                {/* Apple Pay */}
                <div className="bg-black text-white px-2 py-1.5 sm:px-3 sm:py-2 rounded text-xs sm:text-sm font-bold">
                   Pay
                </div>
                {/* Google Pay */}
                <div className="bg-white text-black px-2 py-1.5 sm:px-3 sm:py-2 rounded text-xs sm:text-sm font-bold border">
                  G Pay
                </div>
              </div>
            </div>

            {/* Features */}
            <div className="space-y-3 sm:space-y-4">
              <h3 className="text-base sm:text-lg font-semibold">{t("whyChooseUs")}</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-300">
                  <Truck className="h-3 w-3 sm:h-4 sm:w-4 text-primary flex-shrink-0" />
                  <span>{t("freeShipping")}</span>
                </div>
                <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-300">
                  <Shield className="h-3 w-3 sm:h-4 sm:w-4 text-primary flex-shrink-0" />
                  <span>{t("securePayment")}</span>
                </div>
                <div className="flex items-center space-x-2 text-xs sm:text-sm text-gray-300">
                  <RotateCcw className="h-3 w-3 sm:h-4 sm:w-4 text-primary flex-shrink-0" />
                  <span>{t("dayReturns")}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-3 sm:space-y-4 md:space-y-0">
            <div className="text-xs sm:text-sm text-gray-400 text-center md:text-left">
              © 2026 R4kie. {t("allRightsReserved")}
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-6 text-xs sm:text-sm text-gray-400">
              <Link href="/privacy" className="hover:text-white transition-colors">
                {t("privacyPolicy")}
              </Link>
              <Link href="/terms" className="hover:text-white transition-colors">
                {t("termsOfService")}
              </Link>
              <Link href="/cookies" className="hover:text-white transition-colors">
                {t("cookiePolicy")}
              </Link>
            </div>
            <div className="flex items-center space-x-1.5 sm:space-x-2 text-xs sm:text-sm text-gray-400">
              <span>{t("madeWith")}</span>
              <Heart className="h-3 w-3 sm:h-4 sm:w-4 text-red-500 fill-current" />
              <span>{t("byTeam")}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

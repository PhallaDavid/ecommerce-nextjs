"use client";

import React from "react";
import Link from "next/link";
import {
  Heart,
  Shield,
  Truck,
  Star,
  Users,
  Award,
  Globe,
  Phone,
  Mail,
  MapPin,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/contexts/TranslationContext";

export default function AboutPage() {
  const { t } = useTranslation();
  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      {/* Hero Section */}
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-foreground mb-6">
          {t("aboutTitle")}
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
          {t("aboutMission")}
        </p>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-16">
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="h-8 w-8 text-primary" />
          </div>
          <div className="text-3xl font-bold text-foreground mb-2">10K+</div>
          <div className="text-muted-foreground">{t("happyCustomers")}</div>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Award className="h-8 w-8 text-primary" />
          </div>
          <div className="text-3xl font-bold text-foreground mb-2">500+</div>
          <div className="text-muted-foreground">{t("productsAvailable")}</div>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Globe className="h-8 w-8 text-primary" />
          </div>
          <div className="text-3xl font-bold text-foreground mb-2">50+</div>
          <div className="text-muted-foreground">{t("countriesServed")}</div>
        </div>
        <div className="text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Star className="h-8 w-8 text-primary" />
          </div>
          <div className="text-3xl font-bold text-foreground mb-2">4.8</div>
          <div className="text-muted-foreground">{t("averageRating")}</div>
        </div>
      </div>

      {/* Our Story Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16">
        <div>
          <h2 className="text-3xl font-bold text-foreground mb-6">{t("ourStory")}</h2>
          <div className="space-y-4 text-muted-foreground leading-relaxed">
            <p>{t("ourStoryText1")}</p>
            <p>{t("ourStoryText2")}</p>
            <p>{t("ourStoryText3")}</p>
          </div>
        </div>
        <div className="relative">
          <div className="aspect-square bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center">
            <div className="text-center">
              <div className="w-24 h-24 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="h-12 w-12 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">
                {t("ourPassion")}
              </h3>
              <p className="text-muted-foreground">
                {t("ourPassionText")}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Values Section */}
      <div className="mb-16">
        <h2 className="text-3xl font-bold text-foreground text-center mb-12">
          {t("ourValues")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <Card className="text-center border-0 shadow-lg">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Shield className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">
                {t("trustSecurity")}
              </h3>
              <p className="text-muted-foreground">
                {t("trustSecurityText")}
              </p>
            </CardContent>
          </Card>

          <Card className="text-center border-0 shadow-lg">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">
                {t("qualityAssurance")}
              </h3>
              <p className="text-muted-foreground">
                {t("qualityAssuranceText")}
              </p>
            </CardContent>
          </Card>

          <Card className="text-center border-0 shadow-lg">
            <CardContent className="p-8">
              <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="h-8 w-8 text-primary" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-4">
                {t("customerFirst")}
              </h3>
              <p className="text-muted-foreground">
                {t("customerFirstText")}
              </p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Why Choose Us Section */}
      <div className="bg-muted/50 rounded-2xl p-8 md:p-12 mb-16">
        <h2 className="text-3xl font-bold text-foreground text-center mb-12">
          {t("whyChooseR4kie")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="text-center">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Truck className="h-6 w-6 text-white" />
            </div>
            <h4 className="font-semibold text-foreground mb-2">
              {t("freeShipping")}
            </h4>
            <p className="text-sm text-muted-foreground">
              {t("freeShippingText")}
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Shield className="h-6 w-6 text-white" />
            </div>
            <h4 className="font-semibold text-foreground mb-2">
              {t("securePayments")}
            </h4>
            <p className="text-sm text-muted-foreground">
              {t("securePaymentsText")}
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Award className="h-6 w-6 text-white" />
            </div>
            <h4 className="font-semibold text-foreground mb-2">
              {t("qualityGuarantee")}
            </h4>
            <p className="text-sm text-muted-foreground">
              {t("qualityGuaranteeText")}
            </p>
          </div>
          <div className="text-center">
            <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center mx-auto mb-4">
              <Users className="h-6 w-6 text-white" />
            </div>
            <h4 className="font-semibold text-foreground mb-2">{t("support247")}</h4>
            <p className="text-sm text-muted-foreground">
              {t("support247Text")}
            </p>
          </div>
        </div>
      </div>

      {/* Contact Information */}
      <div className="text-center">
        <h2 className="text-3xl font-bold text-foreground mb-8">
          {t("getInTouch")}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Phone className="h-6 w-6 text-primary" />
            </div>
            <h4 className="font-semibold text-foreground mb-2">{t("phone")}</h4>
            <p className="text-muted-foreground">+1 (555) 123-4567</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Mail className="h-6 w-6 text-primary" />
            </div>
            <h4 className="font-semibold text-foreground mb-2">{t("email")}</h4>
            <p className="text-muted-foreground">support@r4kie.com</p>
          </div>
          <div className="flex flex-col items-center">
            <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <MapPin className="h-6 w-6 text-primary" />
            </div>
            <h4 className="font-semibold text-foreground mb-2">{t("address")}</h4>
            <p className="text-muted-foreground text-center">
              123 Commerce Street
              <br />
              Business District
              <br />
              City, State 12345
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/contact">
            <Button size="lg" className="gap-2">
              {t("contactUs")}
              <Mail className="h-4 w-4" />
            </Button>
          </Link>
          <Link href="/products">
            <Button variant="outline" size="lg">
              {t("startShopping")}
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

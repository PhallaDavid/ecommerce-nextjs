"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ChevronDown,
  ChevronUp,
  HelpCircle,
  Truck,
  CreditCard,
  RotateCcw,
  User,
  ShoppingCart,
  Mail,
  Phone,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/contexts/TranslationContext";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const faqData: FAQItem[] = [
  // Orders
  {
    id: "order-1",
    question: "How do I place an order?",
    answer: "To place an order, browse our products, add items to your cart, and proceed to checkout. You'll need to create an account or sign in, then fill out your shipping and payment information.",
    category: "orders"
  },
  {
    id: "order-2",
    question: "Can I modify or cancel my order after placing it?",
    answer: "Orders can be modified or cancelled within 1 hour of placement. Please contact our customer service team immediately at support@r4kie.com or call +1 (555) 123-4567.",
    category: "orders"
  },
  {
    id: "order-3",
    question: "How do I track my order?",
    answer: "Once your order ships, you'll receive a tracking number via email. You can also check your order status by logging into your account and viewing your order history.",
    category: "orders"
  },

  // Shipping
  {
    id: "shipping-1",
    question: "What are your shipping options?",
    answer: "We offer standard shipping (5-7 business days), expedited shipping (2-3 business days), and express shipping (1-2 business days). Free shipping is available on orders over $50.",
    category: "shipping"
  },
  {
    id: "shipping-2",
    question: "Do you ship internationally?",
    answer: "Yes, we ship to most countries worldwide. International shipping rates and delivery times vary by location. Additional customs fees may apply for international orders.",
    category: "shipping"
  },
  {
    id: "shipping-3",
    question: "How long does shipping take?",
    answer: "Shipping times vary by location and shipping method chosen. Domestic orders typically arrive within 5-7 business days, while international orders may take 10-14 business days or longer.",
    category: "shipping"
  },

  // Returns & Exchanges
  {
    id: "returns-1",
    question: "What is your return policy?",
    answer: "We offer a 30-day return policy on most items. Items must be unused, in original packaging, and include all tags. Some items like personalized products or intimates may not be returnable.",
    category: "returns"
  },
  {
    id: "returns-2",
    question: "How do I initiate a return?",
    answer: "To initiate a return, log into your account, go to your order history, and click 'Return Item' for eligible orders. Alternatively, contact our customer service team for assistance.",
    category: "returns"
  },
  {
    id: "returns-3",
    question: "How long do I have to return an item?",
    answer: "You have 30 days from the date of delivery to initiate a return. Items must be postmarked within 7 days of approval to be eligible for a refund.",
    category: "returns"
  },

  // Payments
  {
    id: "payment-1",
    question: "What payment methods do you accept?",
    answer: "We accept Visa, Mastercard, American Express, Discover, PayPal, Apple Pay, and Google Pay. All payments are processed securely through encrypted connections.",
    category: "payments"
  },
  {
    id: "payment-2",
    question: "Is my payment information secure?",
    answer: "Yes, all payment information is encrypted and processed through secure payment gateways. We never store your full credit card information on our servers.",
    category: "payments"
  },
  {
    id: "payment-3",
    question: "When will I be charged?",
    answer: "Your payment method will be charged at the time of order placement. For pre-orders or backordered items, you may be charged when the item becomes available.",
    category: "payments"
  },

  // Account
  {
    id: "account-1",
    question: "How do I create an account?",
    answer: "Click the 'Sign In' button in the header and select 'Sign Up'. Fill out your information and verify your email address to complete registration.",
    category: "account"
  },
  {
    id: "account-2",
    question: "How do I reset my password?",
    answer: "Click 'Forgot Password' on the sign-in page and enter your email address. You'll receive a password reset link via email.",
    category: "account"
  },
  {
    id: "account-3",
    question: "How do I update my account information?",
    answer: "Log into your account, go to 'Account Settings', and update your personal information, shipping addresses, and payment methods as needed.",
    category: "account"
  },

  // Products
  {
    id: "products-1",
    question: "Do you offer product warranties?",
    answer: "Most products come with a 1-2 year manufacturer warranty. Warranty terms vary by product. Please check the product description or contact us for specific warranty information.",
    category: "products"
  },
  {
    id: "products-2",
    question: "Are your products authentic?",
    answer: "Yes, all products sold on our website are 100% authentic and sourced directly from authorized manufacturers and distributors.",
    category: "products"
  }
];

export default function FAQPage() {
  const { t } = useTranslation();
  const [activeCategory, setActiveCategory] = useState("orders");
  const [openItems, setOpenItems] = useState<Set<string>>(new Set());

  const categories = [
    { id: "orders", name: t("ordersCategory"), icon: ShoppingCart },
    { id: "shipping", name: t("shippingCategory"), icon: Truck },
    { id: "returns", name: t("returnsCategory"), icon: RotateCcw },
    { id: "payments", name: t("paymentsCategory"), icon: CreditCard },
    { id: "account", name: t("accountCategory"), icon: User },
    { id: "products", name: t("productsCategory"), icon: HelpCircle },
  ];

  const toggleItem = (itemId: string) => {
    const newOpenItems = new Set(openItems);
    if (newOpenItems.has(itemId)) {
      newOpenItems.delete(itemId);
    } else {
      newOpenItems.add(itemId);
    }
    setOpenItems(newOpenItems);
  };

  const filteredFAQs = faqData.filter(item => item.category === activeCategory);

  return (
    <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground">{t("home")}</Link>
        <span>/</span>
        <span className="text-foreground">{t("faq")}</span>
      </nav>

      <div className="text-center mb-12">
        <h1 className="text-2xl font-bold text-foreground mb-4">
          {t("frequentlyAskedQuestions")}
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          {t("faqDescription")}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Categories */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle>{t("categories")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {categories.map((category) => {
                const Icon = category.icon;
                return (
                  <button
                    key={category.id}
                    onClick={() => setActiveCategory(category.id)}
                    className={`w-full flex items-center space-x-3 p-3 rounded-lg text-left transition-colors ${
                      activeCategory === category.id
                        ? "bg-primary text-primary-foreground"
                        : "hover:bg-muted"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{category.name}</span>
                  </button>
                );
              })}
            </CardContent>
          </Card>
        </div>

        {/* FAQ Content */}
        <div className="lg:col-span-3">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                {categories.find(cat => cat.id === activeCategory)?.icon && (
                  <div className="p-2 bg-primary/10 rounded-full">
                    {React.createElement(categories.find(cat => cat.id === activeCategory)!.icon, {
                      className: "h-5 w-5 text-primary"
                    })}
                  </div>
                )}
                <span>{categories.find(cat => cat.id === activeCategory)?.name} {t("faq")}</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {filteredFAQs.map((item) => (
                <div key={item.id} className="border rounded-lg">
                  <button
                    onClick={() => toggleItem(item.id)}
                    className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors"
                  >
                    <h3 className="font-semibold text-foreground pr-4">
                      {item.question}
                    </h3>
                    {openItems.has(item.id) ? (
                      <ChevronUp className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    ) : (
                      <ChevronDown className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    )}
                  </button>
                  {openItems.has(item.id) && (
                    <div className="px-4 pb-4">
                      <Separator className="mb-4" />
                      <p className="text-muted-foreground leading-relaxed">
                        {item.answer}
                      </p>
                    </div>
                  )}
                </div>
              ))}

              {filteredFAQs.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <HelpCircle className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>{t("noFAQsFound")}</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Still Need Help */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle>{t("stillNeedHelp")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <p className="text-muted-foreground">
                {t("cantFindAnswer")}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-start space-x-3 p-4 border rounded-lg">
                  <Mail className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">{t("emailSupport")}</h4>
                    <p className="text-sm text-muted-foreground">support@r4kie.com</p>
                    <p className="text-xs text-muted-foreground">{t("weRespondWithin")}</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-4 border rounded-lg">
                  <Phone className="h-5 w-5 text-primary mt-0.5" />
                  <div>
                    <h4 className="font-semibold">{t("phoneSupport")}</h4>
                    <p className="text-sm text-muted-foreground">+1 (555) 123-4567</p>
                    <p className="text-xs text-muted-foreground">{t("monFriHours")}</p>
                  </div>
                </div>
              </div>

              <div className="text-center">
                <Button asChild>
                  <Link href="/contact">{t("contactUs")}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

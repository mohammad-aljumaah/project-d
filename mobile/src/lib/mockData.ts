import type { Restaurant } from '../components/restaurant/RestaurantCard';
import type { Cuisine } from '../components/restaurant/CuisineStrip';
import type { Offer } from '../components/restaurant/OfferCard';
import type { Order } from '../components/orders/OrderCard';

export const CUISINES: Cuisine[] = [
    { id: 'mediterranean', label: 'Mediterranean', imageUrl: 'https://images.unsplash.com/photo-1544510808-91bcbee1df55?w=200' },
    { id: 'asian', label: 'Asian', imageUrl: 'https://images.unsplash.com/photo-1512058564366-18510be2db19?w=200' },
    { id: 'italian', label: 'Italian', imageUrl: 'https://images.unsplash.com/photo-1595295333158-4742f28fbd85?w=200' },
    { id: 'american', label: 'American', imageUrl: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=200' },
    { id: 'indian', label: 'Indian', imageUrl: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=200' },
    { id: 'turkish', label: 'Turkish', imageUrl: 'https://images.unsplash.com/photo-1561651823-34feb02250e4?w=200' },
];

export const OFFERS: Offer[] = [
    { id: 'o1', discount: '30% Off', subtitle: 'full menu', footnote: '+ 100 fils delivery', imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600' },
    { id: 'o2', discount: 'Free', subtitle: 'delivery', footnote: 'on orders over KD 5', imageUrl: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=600' },
    { id: 'o3', discount: 'Buy 1', subtitle: 'Get 1 free', footnote: 'selected pizzas', imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600' },
];

export const RESTAURANTS: Restaurant[] = [
    {
        id: '1', name: 'Burger House', cuisine: 'Burgers', rating: 4.8,
        deliveryTimeMin: 25, deliveryTimeMax: 35, deliveryFeeFils: 500, isOpen: true, offer: '20% off',
        imageUrl: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600',
        logoUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200',
    },
    {
        id: '2', name: 'Pizza Corner', cuisine: 'Pizza', rating: 4.5,
        deliveryTimeMin: 30, deliveryTimeMax: 45, deliveryFeeFils: 0, isOpen: true,
        imageUrl: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=600',
        logoUrl: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=200',
    },
    {
        id: '3', name: 'Shawarma Time', cuisine: 'Arabic', rating: 4.7,
        deliveryTimeMin: 20, deliveryTimeMax: 30, deliveryFeeFils: 750, isOpen: false,
        imageUrl: 'https://images.unsplash.com/photo-1633321088355-d0f81134ca3b?w=600',
        logoUrl: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=200',
    },
];

export const ORDERS: Order[] = [
    {
        id: '1', restaurantName: 'Burger House',
        logoUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200',
        status: 'out_for_delivery', itemCount: 3, totalFils: 4250, date: 'Today, 8:24 PM', etaMinutes: 12,
        paymentMethod: 'knet', voucherCode: 'WASEL20', voucherDiscountFils: 850,
    },
    {
        id: '2', restaurantName: 'Pizza Corner',
        logoUrl: 'https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=200',
        status: 'preparing', itemCount: 2, totalFils: 3100, date: 'Today, 8:40 PM', etaMinutes: 30,
        paymentMethod: 'cash',
    },
    {
        id: '3', restaurantName: 'Shawarma Time',
        logoUrl: 'https://images.unsplash.com/photo-1561758033-d89a9ad46330?w=200',
        status: 'delivered', itemCount: 4, totalFils: 5600, date: 'Yesterday, 1:15 PM',
        paymentMethod: 'card', voucherCode: 'EID10', voucherDiscountFils: 600,
    },
    {
        id: '4', restaurantName: 'Burger House',
        logoUrl: 'https://images.unsplash.com/photo-1571091718767-18b5b1457add?w=200',
        status: 'cancelled', itemCount: 1, totalFils: 1500, date: 'Mar 12, 7:02 PM',
        paymentMethod: 'cash',
    },
];
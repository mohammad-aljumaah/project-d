import React from 'react';
import { LegalPage } from '../../../components/legal/LegalPage';

const TermsScreen = () => (
    <LegalPage
        title="Terms of Service"
        updated="January 2026"
        sections={[
            { body: 'Welcome to Wasel. By using our app, you agree to these Terms of Service. Please read them carefully before placing an order.' },
            { heading: '1. Using Wasel', body: 'Wasel is a platform that connects you with restaurants and delivers food to your door. You must be at least 18 years old, or have the consent of a parent or guardian, to create an account and place orders.' },
            { heading: '2. Your account', body: 'You are responsible for keeping your account details and password secure. Any activity that happens under your account is your responsibility. Notify us immediately if you believe your account has been used without your permission.' },
            { heading: '3. Orders and payment', body: 'When you place an order, you agree to pay the listed price, including any delivery fees and applicable charges. Prices are set by the restaurants and may change. Payment is collected through the methods available at checkout.' },
            { heading: '4. Cancellations', body: 'You may cancel an order while it is still pending. Once a restaurant begins preparing your order, it may no longer be possible to cancel. Refunds, where applicable, are handled on a case-by-case basis.' },
            { heading: '5. Delivery', body: 'Estimated delivery times are provided as a guide and are not guaranteed. Delays may occur due to traffic, weather, or restaurant availability. Please ensure your delivery address and contact details are accurate.' },
            { heading: '6. Conduct', body: 'You agree to use Wasel lawfully and respectfully. Abusive behavior toward delivery partners, restaurant staff, or our support team may result in suspension of your account.' },
            { heading: '7. Changes to these terms', body: 'We may update these Terms from time to time. Continued use of Wasel after changes take effect means you accept the updated Terms.' },
            { heading: '8. Contact', body: 'If you have questions about these Terms, reach us through the Contact us page in the app.' },
        ]}
    />
);

export default TermsScreen;
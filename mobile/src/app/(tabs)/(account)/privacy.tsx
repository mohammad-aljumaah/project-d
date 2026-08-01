import React from 'react';
import { LegalPage } from '../../../components/legal/LegalPage';

const PrivacyScreen = () => (
    <LegalPage
        title="Privacy Policy"
        updated="January 2026"
        sections={[
            { body: 'Your privacy matters to us. This policy explains what information Wasel collects, how we use it, and the choices you have.' },
            { heading: '1. Information we collect', body: 'We collect the information you provide when you create an account — your name, email, and phone number — along with your delivery addresses and order history. We also collect location information to show you nearby restaurants and enable delivery.' },
            { heading: '2. How we use your information', body: 'We use your information to process orders, deliver food to the correct address, provide customer support, and improve the app. We may use your contact details to send order updates and important account notices.' },
            { heading: '3. Sharing your information', body: 'We share the details necessary to complete your order — such as your address and phone number — with the restaurant and delivery partner fulfilling it. We do not sell your personal information to third parties.' },
            { heading: '4. Location data', body: 'With your permission, we use your device location to find restaurants near you and to help delivery partners reach you. You can control location access at any time through your device settings.' },
            { heading: '5. Data security', body: 'We take reasonable measures to protect your information, including securing your password and encrypting sensitive data. No system is completely secure, so we encourage you to keep your account details private.' },
            { heading: '6. Your rights', body: 'You can view and update your personal information at any time in the Account section. You may also request deletion of your account, after which we remove your personal data in line with applicable law.' },
            { heading: '7. Changes to this policy', body: 'We may update this Privacy Policy periodically. We will notify you of significant changes through the app.' },
            { heading: '8. Contact', body: 'For any privacy questions, reach us through the Contact us page in the app.' },
        ]}
    />
);

export default PrivacyScreen;
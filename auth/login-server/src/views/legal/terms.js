'use strict';

const config = require('./config');
const { renderLegalLayout } = require('./legal-layout');

function renderTerms() {
  const toc = [
    { id: 'introduction', title: '1. Introduction & Overview' },
    { id: 'acceptance', title: '2. Acceptance of Terms' },
    { id: 'eligibility', title: '3. Eligibility & Age Policy' },
    { id: 'service-description', title: '4. Description of Service' },
    { id: 'accounts-security', title: '5. Accounts & Authentication' },
    { id: 'access-keys', title: '6. Access Keys & Verification' },
    { id: 'downloads-software', title: '7. Client Downloads & Software' },
    { id: 'fair-play', title: '8. Fair Play & Conduct' },
    { id: 'prohibited-activities', title: '9. Prohibited Activities' },
    { id: 'intellectual-property', title: '10. Intellectual Property' },
    { id: 'service-availability', title: '11. Availability & Maintenance' },
    { id: 'suspension-termination', title: '12. Suspension & Termination' },
    { id: 'disclaimer-warranties', title: '13. Disclaimer of Warranties' },
    { id: 'limitation-liability', title: '14. Limitation of Liability' },
    { id: 'indemnification', title: '15. Indemnification' },
    { id: 'governing-law', title: '16. Governing Law & Disputes' },
    { id: 'changes-to-terms', title: '17. Changes to These Terms' },
    { id: 'contact-information', title: '18. Contact Information' },
  ];

  const contentHtml = `
    <!-- Key Takeaways Callout -->
    <div class="callout-box info">
      <div class="callout-header">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>
        <span>Summary in Plain English</span>
      </div>
      <p>
        FreeFireServer (EUXISS) is a free, non-commercial private server emulator created for research, network experimentation, and community gameplay. By using our portals, downloading client files, generating access keys, or joining matches, you agree to respect fair play rules, avoid cheating or exploiting, and understand that this is an independent community project not affiliated with Garena.
      </p>
    </div>

    <!-- Section 1 -->
    <section id="introduction">
      <div class="section-header-wrap">
        <span class="section-num">01</span>
        <h2 class="section-heading">
          <span>Introduction &amp; Overview</span>
          <a href="#introduction" class="section-anchor-link" aria-label="Link to Section 1">#</a>
        </h2>
      </div>
      <p>
        Welcome to <strong>FreeFireServer</strong> (operating under the <strong>PROJECT EUXISS</strong> brand, referred to herein as "FreeFireServer", "EUXISS", "we", "us", or "our"). These Terms of Service ("Terms") constitute a legally binding agreement between you ("User", "Player", or "you") and the operators of FreeFireServer.
      </p>
      <p>
        These Terms govern your access to and use of all websites, authentication endpoints, access key generators, client download repositories, Discord bot integrations, and real-time game server infrastructure associated with FreeFireServer (collectively, the "Service").
      </p>
      <p>
        Please read these Terms carefully before accessing or using any component of the Service. If you do not agree with any provision set forth herein, you must immediately cease all access and uninstall any associated client software.
      </p>
    </section>

    <!-- Section 2 -->
    <section id="acceptance">
      <div class="section-header-wrap">
        <span class="section-num">02</span>
        <h2 class="section-heading">
          <span>Acceptance of Terms</span>
          <a href="#acceptance" class="section-anchor-link" aria-label="Link to Section 2">#</a>
        </h2>
      </div>
      <p>
        By creating an account, authenticating via Discord OAuth2, generating access keys, downloading game patches or APK files, or connecting a game client to our TCP/UDP server addresses, you acknowledge that you have read, understood, and agreed to be bound by these Terms and our companion <a href="${config.routes.privacy}">Privacy Policy</a> and <a href="${config.routes.cookies}">Cookie Policy</a>.
      </p>
      <p>
        Your continued interaction with the Service following the publication of any modifications to these Terms constitutes your unequivocal acceptance of such revised terms.
      </p>
    </section>

    <!-- Section 3 -->
    <section id="eligibility">
      <div class="section-header-wrap">
        <span class="section-num">03</span>
        <h2 class="section-heading">
          <span>Eligibility &amp; Age Policy</span>
          <a href="#eligibility" class="section-anchor-link" aria-label="Link to Section 3">#</a>
        </h2>
      </div>
      <p>
        You must be at least 13 years of age (or the minimum legal age required in your country of residence to consent to digital online services) to use the Service. If you are between the ages of 13 and the age of legal majority in your jurisdiction, you represent that your parent or legal guardian has reviewed and consented to these Terms on your behalf.
      </p>
      <p>
        The Service is not intended for children under 13 years of age, and we do not knowingly permit account creation or collect information from individuals under that age.
      </p>
    </section>

    <!-- Section 4 -->
    <section id="service-description">
      <div class="section-header-wrap">
        <span class="section-num">04</span>
        <h2 class="section-heading">
          <span>Description of the Service</span>
          <a href="#service-description" class="section-anchor-link" aria-label="Link to Section 4">#</a>
        </h2>
      </div>
      <p>
        FreeFireServer provides an independent multiplayer game server environment and protocol translation layer designed to interface with compatible client builds for educational research, latency testing, and custom game matches. Features of the Service include:
      </p>
      <ul>
        <li><strong>Account Authentication &amp; Pairing:</strong> Web-based registration, credential verification, and Discord OAuth account linking.</li>
        <li><strong>Access Key Lifecycle:</strong> Route verification and transient key generation for server session admission.</li>
        <li><strong>Matchmaking &amp; Real-Time Gameplay:</strong> Protobuf-driven match routing, lobby management, room creation, and TCP/UDP gameplay transport.</li>
        <li><strong>Client Distribution:</strong> Curated APK/XAPK download packages configured for private server connectivity.</li>
      </ul>
      <div class="callout-box info">
        <div class="callout-header">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <span>Non-Commercial Policy: No In-Game Purchases or Subscriptions</span>
        </div>
        <p>
          FreeFireServer operates strictly on a non-commercial, free-to-play basis. We do not sell in-game currency, virtual diamonds, subscription passes, or pay-to-win perks for real money. Any website or individual claiming to sell paid items on behalf of FreeFireServer is fraudulent.
        </p>
      </div>
    </section>

    <!-- Section 5 -->
    <section id="accounts-security">
      <div class="section-header-wrap">
        <span class="section-num">05</span>
        <h2 class="section-heading">
          <span>Accounts &amp; Account Security</span>
          <a href="#accounts-security" class="section-anchor-link" aria-label="Link to Section 5">#</a>
        </h2>
      </div>
      <p>
        To access certain features of the Service, you may be required to register an account using a unique username and password or authenticate using your Discord account.
      </p>
      <ul>
        <li><strong>Credential Confidentiality:</strong> You are solely responsible for maintaining the confidentiality of your credentials, authentication tokens, and session keys. You agree not to share your account credentials with any third party.</li>
        <li><strong>Account Activity:</strong> You accept full responsibility for all actions, matches played, and chat messages generated under your account credentials.</li>
        <li><strong>Multi-Account &amp; Bot Policy:</strong> Automated account creation, credential stuffing, and bot registration scripts are strictly prohibited and will result in immediate IP and subnet bans.</li>
        <li><strong>Compromised Accounts:</strong> If you suspect unauthorized access to your account or session token, you must notify our moderation team immediately via our official Discord.</li>
      </ul>
    </section>

    <!-- Section 6 -->
    <section id="access-keys">
      <div class="section-header-wrap">
        <span class="section-num">06</span>
        <h2 class="section-heading">
          <span>Access Keys &amp; Verification System</span>
          <a href="#access-keys" class="section-anchor-link" aria-label="Link to Section 6">#</a>
        </h2>
      </div>
      <p>
        Access to specific game server rooms, lobbies, or features may require an active <strong>Access Key</strong> generated through our key portal.
      </p>
      <ul>
        <li>Keys are cryptographically hashed, non-transferable, and valid only for the designated duration or session count.</li>
        <li>Bypassing, spoofing, automated scraping, or reverse engineering the access key verification mechanism or partner transit routes is a direct violation of these Terms.</li>
        <li>We reserve the right to revoke, expire, or regenerate access keys at our sole discretion to preserve server stability and security.</li>
      </ul>
    </section>

    <!-- Section 7 -->
    <section id="downloads-software">
      <div class="section-header-wrap">
        <span class="section-num">07</span>
        <h2 class="section-heading">
          <span>Client Downloads &amp; Software</span>
          <a href="#downloads-software" class="section-anchor-link" aria-label="Link to Section 7">#</a>
        </h2>
      </div>
      <p>
        We may provide access to client packages (such as APK or XAPK files) preconfigured with server host overrides to enable communication with our infrastructure.
      </p>
      <ul>
        <li>Client packages are provided solely for compatibility with FreeFireServer and for personal, non-commercial entertainment.</li>
        <li>You agree to install client files only from our official portals (e.g. <code>download.11-eleven.xyz</code>) to ensure integrity and prevent malware risks.</li>
        <li>You acknowledge that running modified application packages on your Android device or emulator is done at your own risk and discretion.</li>
      </ul>
    </section>

    <!-- Section 8 -->
    <section id="fair-play">
      <div class="section-header-wrap">
        <span class="section-num">08</span>
        <h2 class="section-heading">
          <span>Fair Play &amp; Community Conduct</span>
          <a href="#fair-play" class="section-anchor-link" aria-label="Link to Section 8">#</a>
        </h2>
      </div>
      <p>
        FreeFireServer is committed to providing a competitive, fun, and respectful environment for all players. When communicating in lobbies, in-game chat, or community Discord channels, you agree to:
      </p>
      <ul>
        <li>Treat all players, moderators, and staff with courtesy and respect.</li>
        <li>Refrain from hate speech, harassment, discrimination, bullying, threatening behavior, or toxic conduct.</li>
        <li>Maintain fair play ethics during matchmaking and custom room tournaments.</li>
        <li>Immediately report bugs, glitches, or unintended exploits to the development team rather than abusing them in live matches.</li>
      </ul>
    </section>

    <!-- Section 9 -->
    <section id="prohibited-activities">
      <div class="section-header-wrap">
        <span class="section-num">09</span>
        <h2 class="section-heading">
          <span>Strictly Prohibited Activities</span>
          <a href="#prohibited-activities" class="section-anchor-link" aria-label="Link to Section 9">#</a>
        </h2>
      </div>
      <p>
        Engaging in any of the following activities will result in immediate and permanent termination of your account, revocation of access keys, and potential blacklisting of your device/IP address:
      </p>
      <ul>
        <li><strong>Cheating &amp; Memory Injection:</strong> Using aimbots, wallhacks, speed modifications, fly hacks, auto-headshot hooks, memory injection tools (e.g., GameGuardian, modified libil2cpp), or custom scripts that alter gameplay mechanics.</li>
        <li><strong>Infrastructure Attacks:</strong> Launching, assisting, or participating in Denial of Service (DoS/DDoS) attacks, flood attacks, or port exhaustion targeting server ports (including 19132, 19133, 19134, 8084, or web API endpoints).</li>
        <li><strong>Protocol Abuse &amp; Packet Injection:</strong> Crafting fraudulent protobuf packets, spoofing player IDs, forging match score settlements, or exploiting TCP/UDP socket connections.</li>
        <li><strong>Impersonation &amp; Social Engineering:</strong> Impersonating FreeFireServer administrators, developers, moderators, or Garena staff.</li>
        <li><strong>Commercial Exploitation:</strong> Selling, renting, sublicensing, or monetizing access keys, accounts, or private server tools for financial gain.</li>
        <li><strong>Malicious Distribution:</strong> Distributing infected game builds, trojans, ransomware, or keyloggers bundled with our client tools.</li>
      </ul>
    </section>

    <!-- Section 10 -->
    <section id="intellectual-property">
      <div class="section-header-wrap">
        <span class="section-num">10</span>
        <h2 class="section-heading">
          <span>Intellectual Property &amp; Non-Affiliation Disclaimer</span>
          <a href="#intellectual-property" class="section-anchor-link" aria-label="Link to Section 10">#</a>
        </h2>
      </div>
      <div class="callout-box warning">
        <div class="callout-header">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          <span>Official Trademark Notice &amp; Third-Party Rights</span>
        </div>
        <p>
          <strong>FreeFireServer (PROJECT EUXISS) is an independent, non-commercial research project.</strong> It is NOT affiliated with, authorized, sponsored, endorsed, or connected to <strong>Garena International I Private Limited</strong>, <strong>Sea Limited</strong>, or any of their affiliates or subsidiaries.
        </p>
      </div>
      <p>
        "Free Fire", "Garena", all associated game titles, logos, character models, audio assets, animations, and visual artworks are registered trademarks and copyrighted material owned exclusively by Garena International and their respective licensors.
      </p>
      <p>
        All custom backend server logic, protocol translation implementations, matchmaking architectures, web portals, and documentation authored by the FreeFireServer community remain the intellectual property of the project contributors and are distributed under open community principles.
      </p>
    </section>

    <!-- Section 11 -->
    <section id="service-availability">
      <div class="section-header-wrap">
        <span class="section-num">11</span>
        <h2 class="section-heading">
          <span>Service Availability &amp; Modifications</span>
          <a href="#service-availability" class="section-anchor-link" aria-label="Link to Section 11">#</a>
        </h2>
      </div>
      <p>
        While we strive for high uptime and low server latency, FreeFireServer is provided on an experimental community basis. We do not guarantee uninterrupted, error-free, or continuous service availability.
      </p>
      <p>
        We reserve the right to modify, suspend, throttle, restart, or permanently discontinue any feature, server node, or the entire Service at any time, with or without prior notice, for reasons including but not limited to maintenance, protocol updates, infrastructure migrations, or security hardening.
      </p>
    </section>

    <!-- Section 12 -->
    <section id="suspension-termination">
      <div class="section-header-wrap">
        <span class="section-num">12</span>
        <h2 class="section-heading">
          <span>Suspension &amp; Termination</span>
          <a href="#suspension-termination" class="section-anchor-link" aria-label="Link to Section 12">#</a>
        </h2>
      </div>
      <p>
        We reserve the right to temporarily suspend or permanently terminate your account, ban your player UID, invalidate your active access keys, and block your network IP address at any time without liability, if:
      </p>
      <ul>
        <li>You violate any provision of these Terms or companion policies.</li>
        <li>Your network traffic causes instability, high packet loss, or server disruptions.</li>
        <li>You attempt to exploit security vulnerabilities or bypass anti-cheat mechanisms.</li>
        <li>Required by law enforcement or legitimate legal requests.</li>
      </ul>
      <p>
        You may terminate your agreement with FreeFireServer at any time by ceasing all use of the Service and requesting account record deletion through our support team.
      </p>
    </section>

    <!-- Section 13 -->
    <section id="disclaimer-warranties">
      <div class="section-header-wrap">
        <span class="section-num">13</span>
        <h2 class="section-heading">
          <span>Disclaimer of Warranties</span>
          <a href="#disclaimer-warranties" class="section-anchor-link" aria-label="Link to Section 13">#</a>
        </h2>
      </div>
      <p>
        TO THE MAXIMUM EXTENT PERMITTED BY APPLICABLE LAW, THE SERVICE, INCLUDING ALL SOFTWARE, ACCESS KEYS, SERVERS, AND CONTENT, IS PROVIDED STRICTLY ON AN <strong>"AS IS"</strong> AND <strong>"AS AVAILABLE"</strong> BASIS, WITHOUT WARRANTIES OF ANY KIND, WHETHER EXPRESS, IMPLIED, STATUTORY, OR OTHERWISE.
      </p>
      <p>
        WE EXPRESSLY DISCLAIM ALL WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, TITLE, ACCURACY, SECURITY, SYSTEM INTEGRATION, AND NON-INFRINGEMENT. WE DO NOT WARRANT THAT THE SERVICE WILL MEET YOUR REQUIREMENTS, OPERATE WITHOUT INTERRUPTION, BE FREE OF BUGS, OR BE COMPATIBLE WITH EVERY ANDROID DEVICE OR EMULATOR.
      </p>
    </section>

    <!-- Section 14 -->
    <section id="limitation-liability">
      <div class="section-header-wrap">
        <span class="section-num">14</span>
        <h2 class="section-heading">
          <span>Limitation of Liability</span>
          <a href="#limitation-liability" class="section-anchor-link" aria-label="Link to Section 14">#</a>
        </h2>
      </div>
      <p>
        TO THE FULLEST EXTENT PERMISSIBLE UNDER APPLICABLE LAW, IN NO EVENT SHALL THE OPERATORS, DEVELOPERS, MODERATORS, CONTRIBUTORS, OR HOSTING PROVIDERS OF FREEFIRESERVER BE LIABLE FOR ANY INDIRECT, INCIDENTAL, SPECIAL, CONSEQUENTIAL, PUNITIVE, OR EXEMPLARY DAMAGES, INCLUDING BUT NOT LIMITED TO:
      </p>
      <ul>
        <li>Loss of game progress, rankings, virtual statistics, or activation keys.</li>
        <li>Device malfunctions, operating system crashes, or data corruption.</li>
        <li>Unauthorized access, alteration, or interception of your transmissions or account data.</li>
        <li>Service interruptions, network latency, or server downtime.</li>
      </ul>
      <p>
        SINCE THE SERVICE IS PROVIDED 100% FREE OF CHARGE, OUR TOTAL AGGREGATE LIABILITY ARISING OUT OF OR RELATING TO THESE TERMS OR YOUR USE OF THE SERVICE SHALL NOT EXCEED ZERO DOLLARS ($0.00 USD).
      </p>
    </section>

    <!-- Section 15 -->
    <section id="indemnification">
      <div class="section-header-wrap">
        <span class="section-num">15</span>
        <h2 class="section-heading">
          <span>Indemnification</span>
          <a href="#indemnification" class="section-anchor-link" aria-label="Link to Section 15">#</a>
        </h2>
      </div>
      <p>
        You agree to defend, indemnify, and hold harmless FreeFireServer, its maintainers, developers, and community volunteers from and against any claims, liabilities, damages, losses, costs, and expenses (including reasonable legal and attorneys' fees) arising out of or in any way connected with:
      </p>
      <ul>
        <li>Your access to or use of the Service;</li>
        <li>Your violation of any provision of these Terms;</li>
        <li>Your infringement or violation of any third-party intellectual property or privacy right; or</li>
        <li>Any harmful conduct, cheating software deployment, or infrastructure disruption caused by your client session.</li>
      </ul>
    </section>

    <!-- Section 16 -->
    <section id="governing-law">
      <div class="section-header-wrap">
        <span class="section-num">16</span>
        <h2 class="section-heading">
          <span>Governing Law &amp; Dispute Resolution</span>
          <a href="#governing-law" class="section-anchor-link" aria-label="Link to Section 16">#</a>
        </h2>
      </div>
      <p>
        These Terms shall be interpreted and governed in accordance with general international principles of contract law and open-source software community norms, without giving effect to any conflict of law provisions.
      </p>
      <p>
        In the event of any dispute, controversy, or claim arising out of or relating to the Service, you agree to first attempt informal resolution by submitting a detailed description of the grievance to our moderation and administrative team via Discord or email.
      </p>
    </section>

    <!-- Section 17 -->
    <section id="changes-to-terms">
      <div class="section-header-wrap">
        <span class="section-num">17</span>
        <h2 class="section-heading">
          <span>Changes to These Terms</span>
          <a href="#changes-to-terms" class="section-anchor-link" aria-label="Link to Section 17">#</a>
        </h2>
      </div>
      <p>
        We reserve the right to revise, update, or amend these Terms at our discretion. When changes are made, we will update the "Last Updated" date at the top of this page. For significant modifications, we may provide prominent notice on our web portal or community Discord server.
      </p>
      <p>
        Your continued use of the Service following the posting of updated Terms confirms your binding agreement to the modifications.
      </p>
    </section>

    <!-- Section 18 -->
    <section id="contact-information">
      <div class="section-header-wrap">
        <span class="section-num">18</span>
        <h2 class="section-heading">
          <span>Contact Information</span>
          <a href="#contact-information" class="section-anchor-link" aria-label="Link to Section 18">#</a>
        </h2>
      </div>
      <p>
        If you have any questions, legal notices, or feedback regarding these Terms of Service, please reach out to our team through our official channels:
      </p>
      <ul>
        <li><strong>Official Support Email:</strong> <code>${config.supportEmail}</code></li>
        <li><strong>Legal &amp; Abuse Inquiries:</strong> <code>${config.legalEmail}</code></li>
        <li><strong>Community Discord Server:</strong> <a href="${config.discordUrl}" target="_blank" rel="noopener noreferrer">${config.discordUrl}</a></li>
      </ul>
    </section>
  `;

  return renderLegalLayout({
    activePage: 'terms',
    title: 'Terms of Service',
    subtitle: 'Official Terms governing player accounts, client software, fair play standards, and server usage across FreeFireServer.',
    pageDescription: 'Terms of Service governing the use of the FreeFireServer (PROJECT EUXISS) private game server emulator and network.',
    readingTime: '7 min read',
    toc,
    contentHtml,
    prevDoc: null,
    nextDoc: {
      title: 'Privacy Policy',
      href: config.routes.privacy,
    },
  });
}

module.exports = renderTerms;

import React from 'react';
import './footer.css';

function Footer({onHome, onDiscover}) {
    const handleHome = () => {
        if (typeof onHome === 'function') {
            onHome();
        } else {
            window.location.assign('https://github.com/VedV2046/CodeSentry-Project');
        }
    };

    const handleDiscover = () => {
        if (typeof onDiscover === 'function') {
            onDiscover();
        } else {
            window.location.assign('/recents');
        }
    };

    return (
        <footer className="footer">
            <div className="footer-inner">
                <div>
                    <p className="footer-brand">CodeSentry</p>
                    <p className="footer-text">Securing GitHub repositories with AI-powered static analysis.</p>
                </div>
                
                <p className="footer-copy">© 2026 CodeSentry. All rights reserved.</p>

                <div className="footer-links">
                    <button type="button" className="link-button" onClick={handleHome}>Github</button>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
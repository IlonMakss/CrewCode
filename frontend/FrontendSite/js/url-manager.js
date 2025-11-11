class URLManager {
    constructor() {
        this.init();
    }

    init() {
        this.preventHtmlExtension();
        
        this.updateLinks();
        
        this.handleNavigation();
    }

    preventHtmlExtension() {
        window.addEventListener('popstate', (e) => {
            this.cleanURL();
        });

        window.addEventListener('load', () => {
            this.cleanURL();
        });

        const originalPushState = history.pushState;
        history.pushState = function(state, title, url) {
            originalPushState.call(history, state, title, url);
            this.cleanURL();
        }.bind(this);
    }

    cleanURL() {
        const currentPath = window.location.pathname;
        
        if (currentPath.endsWith('.html')) {
            const cleanPath = currentPath.replace(/\.html$/, '');
            history.replaceState(null, '', cleanPath);
        }
        
        if (currentPath.endsWith('index.html') || currentPath.endsWith('/index')) {
            const cleanPath = currentPath.replace(/(\/index\.html|\/index)$/, '/');
            history.replaceState(null, '', cleanPath);
        }
    }

    updateLinks() {
        document.addEventListener('click', (e) => {
            const link = e.target.closest('a');
            if (link && link.href) {
                const href = link.getAttribute('href');
                
                if (href && !href.startsWith('http') && !href.startsWith('#') && !href.startsWith('mailto:') && !href.startsWith('tel:')) {
                    e.preventDefault();
                    
                    let targetUrl = href;
                    
                    if (targetUrl.endsWith('.html')) {
                        targetUrl = targetUrl.replace(/\.html$/, '');
                    }
                    
                    if (targetUrl === '/' || targetUrl === '/index' || targetUrl === '/index.html') {
                        window.location.href = '/';
                    } else {
                        window.location.href = targetUrl;
                    }
                }
            }
        });
    }

    handleNavigation() {
        const currentPath = window.location.pathname;
        let targetPage = currentPath;
        
        if (targetPage === '/' || targetPage === '/index' || targetPage === '/index.html') {
            targetPage = '/';
        } else if (targetPage.endsWith('.html')) {
            targetPage = targetPage.replace(/\.html$/, '');
        }
        
        if (currentPath !== targetPage) {
            history.replaceState(null, '', targetPage);
        }
    }
}

document.addEventListener('DOMContentLoaded', function() {
    new URLManager();
});

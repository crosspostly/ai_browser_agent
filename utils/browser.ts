import { AgentAction } from "../types";

// --- STATE MANAGEMENT ---

enum BrowserPage {
  LOGIN,
  DASHBOARD,
  SEARCH,
}

let currentPage: BrowserPage = BrowserPage.LOGIN;
let pageError: string | undefined = undefined;
const formState = {
  username: '',
  password: ''
};
const searchState = {
  query: '',
  results: [] as string[]
};

// --- DRAWING FUNCTIONS ---

const drawLoginPage = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#202124';
    ctx.font = 'bold 28px Arial';
    ctx.fillText('Welcome Back!', 70, 160);

    ctx.font = '16px Arial';
    ctx.fillText('Please log in to continue.', 70, 200);

    // Form
    ctx.fillText('Username:', 70, 250);
    ctx.strokeRect(180, 230, 250, 30);
    ctx.fillStyle = '#606367';
    ctx.fillText(formState.username, 185, 252);
    
    ctx.fillStyle = '#202124';
    ctx.fillText('Password:', 70, 300);
    ctx.strokeRect(180, 280, 250, 30);
    ctx.fillStyle = '#606367';
    ctx.fillText('*'.repeat(formState.password.length), 185, 302);

    // Button
    ctx.fillStyle = '#1A73E8';
    ctx.fillRect(180, 330, 100, 40); // Coordinates: x: 180-280, y: 330-370
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('Login', 205, 355);
    
    if (pageError && currentPage === BrowserPage.LOGIN) {
        ctx.fillStyle = '#EB5757';
        ctx.font = '14px Arial';
        ctx.fillText(pageError, 180, 400);
    }
};

const drawDashboardPage = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#202124';
    ctx.font = 'bold 28px Arial';
    ctx.fillText('Dashboard', 70, 160);
    ctx.font = '16px Arial';
    ctx.fillText(`Welcome, ${formState.username || 'user'}!`, 70, 200);
    ctx.fillText('You have successfully logged in.', 70, 220);

    // Search bar
    ctx.fillText('Search:', 70, 280);
    ctx.strokeRect(180, 260, 400, 30); // x: 180-580, y: 260-290
    ctx.fillStyle = '#606367';
    ctx.fillText(searchState.query, 185, 282);
    
    // Search Button
    ctx.fillStyle = '#34A853';
    ctx.fillRect(590, 260, 100, 30); // x: 590-690, y: 260-290
    ctx.fillStyle = '#FFFFFF';
    ctx.font = 'bold 16px Arial';
    ctx.fillText('Search', 610, 280);
};

const drawSearchPage = (ctx: CanvasRenderingContext2D) => {
    ctx.fillStyle = '#202124';
    ctx.font = 'bold 28px Arial';
    ctx.fillText(`Search Results for "${searchState.query}"`, 70, 160);
    
    ctx.font = '16px Arial';
    if (searchState.results.length > 0) {
        searchState.results.forEach((result, index) => {
            ctx.fillStyle = '#1A73E8';
            ctx.fillText(result, 70, 200 + (index * 50));
            ctx.fillStyle = '#202124';
            ctx.fillText(`This is a description for result number ${index + 1}.`, 70, 220 + (index * 50));
        });
    } else {
        ctx.fillText('No results found.', 70, 200);
    }
};

/**
 * Creates a canvas-based screenshot representing the current state of the mock browser.
 * @returns A base64-encoded JPEG data URL string.
 */
const createScreenshot = (): string => {
    const canvas = document.createElement('canvas');
    canvas.width = 1280;
    canvas.height = 720;
    const ctx = canvas.getContext('2d');

    if (ctx) {
        // Background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, 1280, 720);

        // Header (URL bar)
        ctx.fillStyle = '#F1F3F4';
        ctx.fillRect(0, 0, 1280, 80);
        ctx.fillStyle = '#E8EAED';
        ctx.fillRect(160, 20, 800, 40);
        ctx.fillStyle = '#202124';
        ctx.font = '16px Arial';
        ctx.fillText(`https://agent.example.com/${currentPage.toString().toLowerCase()}`, 170, 45);
        
        // Main content area
        ctx.strokeStyle = '#BDC1C6';
        ctx.lineWidth = 1;
        ctx.strokeRect(50, 100, 1180, 580);

        // Draw current page
        switch (currentPage) {
            case BrowserPage.LOGIN:
                drawLoginPage(ctx);
                break;
            case BrowserPage.DASHBOARD:
                drawDashboardPage(ctx);
                break;
            case BrowserPage.SEARCH:
                drawSearchPage(ctx);
                break;
        }
    }

    return canvas.toDataURL('image/jpeg');
};


// --- BROWSER FUNCTIONS ---

/**
 * Simulates taking a screenshot of the current browser view.
 */
export const takeScreenshot = async (): Promise<string> => {
    console.log("Taking screenshot...");
    await new Promise(res => setTimeout(res, 200)); // Simulate delay
    return createScreenshot();
};

/**
 * Simulates executing an action in the browser, updating the state.
 */
export const executeAction = async (action: AgentAction): Promise<void> => {
    console.log("Executing action:", action);
    pageError = undefined; // Clear previous errors on a new action attempt

    switch (action.type) {
        case 'navigate':
            if (action.url?.includes('dashboard')) {
                currentPage = BrowserPage.DASHBOARD;
            } else {
                currentPage = BrowserPage.LOGIN;
                formState.username = '';
                formState.password = '';
                searchState.query = '';
            }
            break;
        case 'type':
            // Check coordinates to determine which field to type in
            if (currentPage === BrowserPage.LOGIN) {
                 if (action.coordinates && action.coordinates.y < 270) { // username field
                    formState.username = action.text || '';
                 } else { // password field
                    formState.password = action.text || '';
                 }
            } else if (currentPage === BrowserPage.DASHBOARD) {
                searchState.query = action.text || '';
            }
            break;
        case 'click':
            if (currentPage === BrowserPage.LOGIN && action.coordinates) {
                // Check if click is on the login button
                if (action.coordinates.x > 180 && action.coordinates.x < 280 &&
                    action.coordinates.y > 330 && action.coordinates.y < 370) {
                        if(formState.username === 'admin' && formState.password === 'password123') {
                            currentPage = BrowserPage.DASHBOARD;
                        } else {
                            pageError = "Invalid username or password.";
                            throw new Error("Login failed: Invalid username or password.");
                        }
                    }
            } else if (currentPage === BrowserPage.DASHBOARD && action.coordinates) {
                 // Check if click is on the search button
                if (action.coordinates.x > 590 && action.coordinates.x < 690 &&
                    action.coordinates.y > 260 && action.coordinates.y < 290) {
                        currentPage = BrowserPage.SEARCH;
                        // Simulate search results
                        searchState.results = [
                            `Result 1 for ${searchState.query}`,
                            `Result 2 for ${searchState.query}`,
                            `Result 3 for ${searchState.query}`
                        ];
                    }
            }
            break;
        case 'scroll':
        case 'wait':
            // These actions don't change state in this simulation, just cause a delay.
            break;
    }
    
    // Simulate action execution delay
    await new Promise(res => setTimeout(res, 500 + Math.random() * 500));
};
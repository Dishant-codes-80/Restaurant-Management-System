// Global variables
let isAdmin = false;

// DOM Content Loaded Event
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in as admin from localStorage
    checkAdminStatus();
    
    // Initialize date and time pickers for reservation form
    initDateTimePickers();
    
    // Initialize inventory functionality
    initInventory();
    
    // Initialize menu management
    initMenuManagement();
    
    // Initialize order management
    initOrderManagement();
    
    // Handle admin login
    initAdminLogin();
    
    // Update last modified timestamp
    updateLastModified();
    
    // Toggle visibility of admin-only elements based on login status
    toggleAdminElements();
});

// Check if user is logged in as admin
function checkAdminStatus() {
    isAdmin = localStorage.getItem('isAdmin') === 'true';
}

// Toggle visibility of admin-only elements
function toggleAdminElements() {
    const adminElements = document.querySelectorAll('.admin-only');
    
    adminElements.forEach(element => {
        if (isAdmin) {
            element.style.display = 'block';
        } else {
            element.style.display = 'none';
        }
    });
}

// Initialize date and time pickers for reservation form
function initDateTimePickers() {
    const dateInput = document.getElementById('reservation-date');
    const timeInput = document.getElementById('reservation-time');
    
    if (dateInput) {
        // Set min date to today
        const today = new Date().toISOString().split('T')[0];
        dateInput.setAttribute('min', today);
        
        // Set default value to today
        dateInput.value = today;
    }
}

// Initialize inventory functionality
function initInventory() {
    const inventoryTable = document.getElementById('inventory-table');
    const addIngredientForm = document.getElementById('add-ingredient-form');
    
    if (inventoryTable) {
        // Load inventory data from localStorage or use default data
        loadInventoryData();
        
        // Add event listener for delete buttons
        inventoryTable.addEventListener('click', function(e) {
            if (e.target.classList.contains('btn-delete')) {
                const row = e.target.closest('tr');
                const ingredientId = row.getAttribute('data-id');
                
                if (confirm('Are you sure you want to delete this ingredient?')) {
                    deleteIngredient(ingredientId);
                    row.remove();
                    updateLastModified();
                }
            }
        });
    }
    
    if (addIngredientForm) {
        addIngredientForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nameInput = document.getElementById('ingredient-name');
            const quantityInput = document.getElementById('ingredient-quantity');
            const unitInput = document.getElementById('ingredient-unit');
            
            if (nameInput && quantityInput && unitInput) {
                const newIngredient = {
                    id: Date.now(), // Generate a unique ID
                    name: nameInput.value,
                    quantity: quantityInput.value,
                    unit: unitInput.value
                };
                
                addIngredient(newIngredient);
                
                // Reset form
                addIngredientForm.reset();
                
                // Update last modified timestamp
                updateLastModified();
            }
        });
    }
}

// Load inventory data
function loadInventoryData() {
    const inventoryTable = document.getElementById('inventory-table-body');
    if (!inventoryTable) return;
    
    let inventoryData = JSON.parse(localStorage.getItem('inventoryData')) || [];
    
    // If no data exists, add some default ingredients
    if (inventoryData.length === 0) {
        inventoryData = [
            {id: 1, name: 'Basmati Rice', quantity: 25, unit: 'kg'},
            {id: 2, name: 'Chicken', quantity: 15, unit: 'kg'},
            {id: 3, name: 'Paneer', quantity: 10, unit: 'kg'},
            {id: 4, name: 'Garam Masala', quantity: 5, unit: 'kg'},
            {id: 5, name: 'Fresh Coriander', quantity: 3, unit: 'kg'},
            {id: 6, name: 'Ghee', quantity: 8, unit: 'kg'},
            {id: 7, name: 'Cardamom', quantity: 2, unit: 'kg'},
            {id: 8, name: 'Yogurt', quantity: 12, unit: 'kg'}
        ];
        
        localStorage.setItem('inventoryData', JSON.stringify(inventoryData));
    }
    
    // Render inventory items
    renderInventoryItems(inventoryData);
}

// Render inventory items
function renderInventoryItems(items) {
    const tableBody = document.getElementById('inventory-table-body');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    items.forEach(item => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', item.id);
        
        row.innerHTML = `
            <td>${item.name}</td>
            <td>${item.quantity}</td>
            <td>${item.unit}</td>
            <td>
                <button class="btn btn-edit">Edit</button>
                <button class="btn btn-delete">Delete</button>
            </td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Add a new ingredient
function addIngredient(ingredient) {
    const tableBody = document.getElementById('inventory-table-body');
    if (!tableBody) return;
    
    // Add to localStorage
    let inventoryData = JSON.parse(localStorage.getItem('inventoryData')) || [];
    inventoryData.push(ingredient);
    localStorage.setItem('inventoryData', JSON.stringify(inventoryData));
    
    // Add to DOM
    const row = document.createElement('tr');
    row.setAttribute('data-id', ingredient.id);
    
    row.innerHTML = `
        <td>${ingredient.name}</td>
        <td>${ingredient.quantity}</td>
        <td>${ingredient.unit}</td>
        <td>
            <button class="btn btn-edit">Edit</button>
            <button class="btn btn-delete">Delete</button>
        </td>
    `;
    
    tableBody.appendChild(row);
}

// Delete an ingredient
function deleteIngredient(id) {
    // Delete from localStorage
    let inventoryData = JSON.parse(localStorage.getItem('inventoryData')) || [];
    inventoryData = inventoryData.filter(item => item.id != id);
    localStorage.setItem('inventoryData', JSON.stringify(inventoryData));
}

// Initialize menu management
function initMenuManagement() {
    const menuContainer = document.getElementById('menu-container');
    const addMenuItemForm = document.getElementById('add-menu-item-form');
    
    if (menuContainer) {
        // Load menu data from localStorage or use default data
        loadMenuData();
        
        // Add event listener for delete buttons
        menuContainer.addEventListener('click', function(e) {
            if (e.target.classList.contains('btn-delete') && isAdmin) {
                const menuItem = e.target.closest('.menu-item');
                const itemId = menuItem.getAttribute('data-id');
                
                if (confirm('Are you sure you want to delete this menu item?')) {
                    deleteMenuItem(itemId);
                    menuItem.remove();
                    updateLastModified();
                }
            }
        });
    }
    
    if (addMenuItemForm) {
        addMenuItemForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const nameInput = document.getElementById('menu-item-name');
            const priceInput = document.getElementById('menu-item-price');
            const categoryInput = document.getElementById('menu-item-category');
            const descriptionInput = document.getElementById('menu-item-description');
            
            if (nameInput && priceInput && categoryInput && descriptionInput) {
                const newMenuItem = {
                    id: Date.now(), // Generate a unique ID
                    name: nameInput.value,
                    price: priceInput.value,
                    category: categoryInput.value,
                    description: descriptionInput.value
                };
                
                addMenuItem(newMenuItem);
                
                // Reset form
                addMenuItemForm.reset();
                
                // Update last modified timestamp
                updateLastModified();
            }
        });
    }
}

// Load menu data
function loadMenuData() {
    let menuData = JSON.parse(localStorage.getItem('menuData')) || [];
    
    // If no data exists, add some default menu items
    if (menuData.length === 0) {
        menuData = [
            // Appetizers
            {id: 1, name: 'Paneer Tikka', price: 350, category: 'appetizers', description: 'Marinated cottage cheese cubes grilled to perfection with Indian spices.'},
            {id: 2, name: 'Vegetable Samosas', price: 180, category: 'appetizers', description: 'Crispy pastry filled with spiced potatoes and peas, served with mint chutney.'},
            {id: 3, name: 'Dahi Puri', price: 220, category: 'appetizers', description: 'Hollow crisp puris filled with potatoes, yogurt, and tangy tamarind chutney.'},
            {id: 4, name: 'Chicken Pakora', price: 320, category: 'appetizers', description: 'Tender chicken pieces dipped in spiced gram flour batter and deep-fried.'},
            {id: 5, name: 'Onion Bhaji', price: 180, category: 'appetizers', description: 'Crispy onion fritters made with gram flour batter and Indian spices.'},
            
            // Main Courses
            {id: 6, name: 'Butter Chicken', price: 550, category: 'main', description: 'Classic North Indian dish with tender chicken cooked in a rich, creamy tomato sauce with butter and spices.'},
            {id: 7, name: 'Dal Makhani', price: 380, category: 'main', description: 'Slow-cooked black lentils with butter and cream, a North Indian delicacy.'},
            {id: 8, name: 'Palak Paneer', price: 420, category: 'main', description: 'Cottage cheese cubes in a creamy spinach gravy flavored with aromatic spices.'},
            {id: 9, name: 'Chicken Biryani', price: 480, category: 'main', description: 'Fragrant basmati rice cooked with tender chicken pieces and a blend of aromatic spices.'},
            {id: 10, name: 'Malai Kofta', price: 450, category: 'main', description: 'Soft paneer and vegetable dumplings cooked in a rich, creamy gravy.'},
            {id: 11, name: 'Chole Bhature', price: 360, category: 'main', description: 'Spicy chickpea curry served with deep-fried bread, a popular Punjabi dish.'},
            {id: 12, name: 'Rogan Josh', price: 580, category: 'main', description: 'Kashmiri lamb curry cooked with aromatic spices and yogurt.'},
            
            // Desserts
            {id: 13, name: 'Gulab Jamun', price: 220, category: 'desserts', description: 'Soft, syrup-soaked milk dumplings, a classic Indian sweet.'},
            {id: 14, name: 'Rasmalai', price: 250, category: 'desserts', description: 'Soft cottage cheese patties soaked in sweetened, cardamom-flavored milk.'},
            {id: 15, name: 'Gajar Ka Halwa', price: 280, category: 'desserts', description: 'Traditional carrot-based sweet pudding, garnished with nuts.'},
            {id: 16, name: 'Kulfi', price: 220, category: 'desserts', description: 'Traditional Indian ice cream flavored with cardamom, saffron, and pistachio.'},
            {id: 17, name: 'Jalebi', price: 180, category: 'desserts', description: 'Crispy, syrup-soaked spiral sweets, served warm.'},
            
            // Beverages
            {id: 18, name: 'Masala Chai', price: 120, category: 'beverages', description: 'Traditional Indian spiced tea with milk.'},
            {id: 19, name: 'Mango Lassi', price: 180, category: 'beverages', description: 'Sweet yogurt drink blended with mango and cardamom.'},
            {id: 20, name: 'Fresh Lime Soda', price: 150, category: 'beverages', description: 'Refreshing lime and soda drink, available sweet or salty.'},
            {id: 21, name: 'Badam Milk', price: 160, category: 'beverages', description: 'Almond-flavored milk with saffron and cardamom.'},
            {id: 22, name: 'Fresh Coconut Water', price: 130, category: 'beverages', description: 'Refreshing natural coconut water served in the shell.'}
        ];
        
        localStorage.setItem('menuData', JSON.stringify(menuData));
    }
    
    // Render menu items
    renderMenuItems(menuData);
}

// Render menu items
function renderMenuItems(items) {
    const categories = ['appetizers', 'main', 'desserts', 'beverages'];
    
    categories.forEach(category => {
        const categoryContainer = document.getElementById(`${category}-container`);
        if (!categoryContainer) return;
        
        const categoryItems = items.filter(item => item.category === category);
        
        categoryContainer.innerHTML = '';
        
        categoryItems.forEach(item => {
            const menuItem = document.createElement('div');
            menuItem.className = 'menu-item';
            menuItem.setAttribute('data-id', item.id);
            
            menuItem.innerHTML = `
                <h4>${item.name}</h4>
                <div class="price">₹${item.price}</div>
                <p class="description">${item.description}</p>
                ${isAdmin ? '<button class="btn btn-delete admin-only">Remove</button>' : ''}
            `;
            
            categoryContainer.appendChild(menuItem);
        });
    });
}

// Add a new menu item
function addMenuItem(item) {
    // Add to localStorage
    let menuData = JSON.parse(localStorage.getItem('menuData')) || [];
    menuData.push(item);
    localStorage.setItem('menuData', JSON.stringify(menuData));
    
    // Add to DOM
    const categoryContainer = document.getElementById(`${item.category}-container`);
    if (!categoryContainer) return;
    
    const menuItem = document.createElement('div');
    menuItem.className = 'menu-item';
    menuItem.setAttribute('data-id', item.id);
    
    menuItem.innerHTML = `
        <h4>${item.name}</h4>
        <div class="price">₹${item.price}</div>
        <p class="description">${item.description}</p>
        ${isAdmin ? '<button class="btn btn-delete admin-only">Remove</button>' : ''}
    `;
    
    categoryContainer.appendChild(menuItem);
}

// Delete a menu item
function deleteMenuItem(id) {
    // Delete from localStorage
    let menuData = JSON.parse(localStorage.getItem('menuData')) || [];
    menuData = menuData.filter(item => item.id != id);
    localStorage.setItem('menuData', JSON.stringify(menuData));
}

// Initialize order management
function initOrderManagement() {
    const ordersTable = document.getElementById('orders-table');
    
    if (ordersTable) {
        // Load orders data from localStorage or use default data
        loadOrdersData();
        
        // Add event listener for status change buttons
        ordersTable.addEventListener('click', function(e) {
            if (e.target.classList.contains('btn-status')) {
                const row = e.target.closest('tr');
                const orderId = row.getAttribute('data-id');
                const statusCell = row.querySelector('.order-status');
                
                // Change status (cycle through: pending, preparing, ready, completed)
                let currentStatus = statusCell.textContent.trim().toLowerCase();
                let newStatus;
                
                switch (currentStatus) {
                    case 'pending':
                        newStatus = 'Preparing';
                        break;
                    case 'preparing':
                        newStatus = 'Ready';
                        break;
                    case 'ready':
                        newStatus = 'Completed';
                        break;
                    case 'completed':
                        newStatus = 'Pending';
                        break;
                    default:
                        newStatus = 'Pending';
                }
                
                updateOrderStatus(orderId, newStatus);
                statusCell.textContent = newStatus;
                
                // Update the status class
                row.className = '';
                row.classList.add(newStatus.toLowerCase());
                
                // Update last modified timestamp
                updateLastModified();
            }
        });
    }
}

// Load orders data
function loadOrdersData() {
    const ordersTableBody = document.getElementById('orders-table-body');
    if (!ordersTableBody) return;
    
    let ordersData = JSON.parse(localStorage.getItem('ordersData')) || [];
    
    // If no data exists, add some default orders
    if (ordersData.length === 0) {
        ordersData = [
            {id: 1, customer: 'Rajesh Sharma', items: 'Butter Chicken, Garlic Naan, Mango Lassi', time: '2023-06-10 18:30', status: 'Completed'},
            {id: 2, customer: 'Priya Patel', items: 'Paneer Tikka, Biryani, Gulab Jamun', time: '2023-06-10 19:15', status: 'Completed'},
            {id: 3, customer: 'Vikram Malhotra', items: 'Dal Makhani, Butter Naan, Masala Chai', time: '2023-06-10 20:00', status: 'Ready'},
            {id: 4, customer: 'Anjali Desai', items: 'Chicken Biryani, Raita, Kheer', time: '2023-06-10 20:45', status: 'Preparing'},
            {id: 5, customer: 'Amit Verma', items: 'Chole Bhature, Lassi, Rasmalai', time: 'Today 19:00', status: 'Pending'}
        ];
        
        localStorage.setItem('ordersData', JSON.stringify(ordersData));
    }
    
    // Render orders
    renderOrders(ordersData);
}

// Render orders
function renderOrders(orders) {
    const tableBody = document.getElementById('orders-table-body');
    if (!tableBody) return;
    
    tableBody.innerHTML = '';
    
    orders.forEach(order => {
        const row = document.createElement('tr');
        row.setAttribute('data-id', order.id);
        row.className = order.status.toLowerCase();
        
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.customer}</td>
            <td>${order.items}</td>
            <td>${order.time}</td>
            <td class="order-status">${order.status}</td>
            <td><button class="btn btn-status">Change Status</button></td>
        `;
        
        tableBody.appendChild(row);
    });
}

// Update order status
function updateOrderStatus(id, newStatus) {
    // Update in localStorage
    let ordersData = JSON.parse(localStorage.getItem('ordersData')) || [];
    
    // Find the order and update its status
    ordersData = ordersData.map(order => {
        if (order.id == id) {
            return {...order, status: newStatus};
        }
        return order;
    });
    
    localStorage.setItem('ordersData', JSON.stringify(ordersData));
}

// Initialize admin login
function initAdminLogin() {
    const loginForm = document.getElementById('admin-login-form');
    const logoutBtn = document.getElementById('logout-btn');
    
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const usernameInput = document.getElementById('username');
            const passwordInput = document.getElementById('password');
            
            // Simple admin authentication (in a real app, this would be handled server-side)
            if (usernameInput.value === 'admin' && passwordInput.value === 'admin123') {
                // Set admin status in localStorage
                localStorage.setItem('isAdmin', 'true');
                isAdmin = true;
                
                // Redirect to homepage or dashboard
                window.location.href = 'index.html';
            } else {
                alert('Invalid username or password');
            }
        });
    }
    
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function() {
            // Clear admin status in localStorage
            localStorage.removeItem('isAdmin');
            isAdmin = false;
            
            // Toggle admin elements
            toggleAdminElements();
            
            // Show logout message
            alert('You have been logged out');
        });
    }
}

// Update last modified timestamp
function updateLastModified() {
    const lastModifiedElements = document.querySelectorAll('.last-updated');
    
    lastModifiedElements.forEach(element => {
        const now = new Date();
        const formattedDate = now.toLocaleDateString();
        const formattedTime = now.toLocaleTimeString();
        
        element.textContent = `Last Updated: ${formattedDate} ${formattedTime}`;
    });
}
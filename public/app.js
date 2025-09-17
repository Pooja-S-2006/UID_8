document.addEventListener('DOMContentLoaded', () => {
    const itemForm = document.getElementById('itemForm');
    const itemsList = document.getElementById('itemsList');
    const loading = document.getElementById('loading');
    const noItems = document.getElementById('noItems');
    const cancelBtn = document.getElementById('cancelBtn');
    
    let isEditing = false;
    let currentItemId = null;

    // Event Listeners
    itemForm.addEventListener('submit', handleSubmit);
    cancelBtn.addEventListener('click', cancelEdit);

    // Initial load
    fetchItems();

    // Handle form submission
    async function handleSubmit(e) {
        e.preventDefault();
        
        const title = document.getElementById('title').value.trim();
        const description = document.getElementById('description').value.trim();
        
        if (!title || !description) return;
        
        const itemData = { title, description };
        
        try {
            if (isEditing) {
                await updateItem(currentItemId, itemData);
            } else {
                await createItem(itemData);
            }
            
            // Reset form
            itemForm.reset();
            isEditing = false;
            currentItemId = null;
            cancelBtn.style.display = 'none';
            
            // Refresh the items list
            fetchItems();
        } catch (error) {
            console.error('Error saving item:', error);
            alert('Error saving item. Please try again.');
        }
    }

    // Fetch all items
    async function fetchItems() {
        try {
            loading.style.display = 'block';
            noItems.classList.add('d-none');
            
            const response = await fetch('/api/items');
            const items = await response.json();
            
            renderItems(items);
        } catch (error) {
            console.error('Error fetching items:', error);
            alert('Error loading items. Please refresh the page.');
        } finally {
            loading.style.display = 'none';
        }
    }

    // Create a new item
    async function createItem(itemData) {
        const response = await fetch('/api/items', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(itemData),
        });
        
        if (!response.ok) {
            throw new Error('Failed to create item');
        }
        
        return response.json();
    }

    // Update an existing item
    async function updateItem(id, itemData) {
        const response = await fetch(`/api/items/${id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(itemData),
        });
        
        if (!response.ok) {
            throw new Error('Failed to update item');
        }
        
        return response.json();
    }

    // Delete an item
    async function deleteItem(id) {
        if (!confirm('Are you sure you want to delete this item?')) return;
        
        try {
            const response = await fetch(`/api/items/${id}`, {
                method: 'DELETE',
            });
            
            if (!response.ok) {
                throw new Error('Failed to delete item');
            }
            
            // Refresh the items list
            fetchItems();
        } catch (error) {
            console.error('Error deleting item:', error);
            alert('Error deleting item. Please try again.');
        }
    }

    // Edit an item
    function editItem(id, title, description) {
        isEditing = true;
        currentItemId = id;
        
        document.getElementById('title').value = title;
        document.getElementById('description').value = description;
        
        // Scroll to form
        document.getElementById('itemForm').scrollIntoView({ behavior: 'smooth' });
        
        // Show cancel button
        cancelBtn.style.display = 'inline-block';
    }

    // Cancel edit mode
    function cancelEdit() {
        isEditing = false;
        currentItemId = null;
        itemForm.reset();
        cancelBtn.style.display = 'none';
    }

    // Render items to the DOM
    function renderItems(items) {
        if (items.length === 0) {
            noItems.classList.remove('d-none');
            itemsList.innerHTML = '';
            return;
        }
        
        noItems.classList.add('d-none');
        
        const itemsHTML = items.map(item => `
            <div class="list-group-item" data-id="${item._id}">
                <div class="item-content">
                    <h5>${item.title}</h5>
                    <p>${item.description}</p>
                </div>
                <div class="item-actions">
                    <button class="btn btn-warning btn-sm" 
                            onclick="document.dispatchEvent(new CustomEvent('editItem', { detail: { id: '${item._id}', title: '${item.title.replace(/'/g, "\\'")}', description: '${item.description.replace(/'/g, "\\'")}' }}))">
                        Edit
                    </button>
                    <button class="btn btn-danger btn-sm" 
                            onclick="document.dispatchEvent(new CustomEvent('deleteItem', { detail: '${item._id}' }))">
                        Delete
                    </button>
                </div>
            </div>
        `).join('');
        
        itemsList.innerHTML = itemsHTML;
    }

    // Global event listeners for dynamically created buttons
    document.addEventListener('deleteItem', (e) => {
        deleteItem(e.detail);
    });

    document.addEventListener('editItem', (e) => {
        const { id, title, description } = e.detail;
        editItem(id, title, description);
    });
});

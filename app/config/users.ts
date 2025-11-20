export interface User {
    username: string;
    password: string;
    role: 'admin' | 'employee' | 'user' | 'limited';
    displayName: string;
}

export interface Contact {
    id: string;
    name: string;
    phoneNumber: string;
    avatar?: string;
}

export interface Employee {
    id: string;
    name: string;
    email: string;
    username: string;
    password: string;
    phoneNumber?: string;
    createdAt: number;
}

export interface Client {
    id: string;
    name: string;
    phoneNumber: string;
    assignedEmployees: string[]; // Array of employee IDs
    avatar?: string;
    createdAt: number;
}

// Storage keys
const EMPLOYEES_KEY = 'whatsapp_employees';
const CLIENTS_KEY = 'whatsapp_clients';

// Original dummy contacts (for backward compatibility)
export const CONTACTS: Contact[] = [
    {
        id: '1',
        name: 'Contact 1',
        phoneNumber: '916201087076',
        avatar: '👤'
    },
    {
        id: '2',
        name: 'Contact 2',
        phoneNumber: '919686697163',
        avatar: '👤'
    },
    {
        id: '3',
        name: 'Contact 3',
        phoneNumber: '919986254345',
        avatar: '👤'
    },
    {
        id: '4',
        name: 'Contact 4',
        phoneNumber: '919480081459',
        avatar: '👤'
    },
    {
        id: '5',
        name: 'Contact 5',
        phoneNumber: '918800199311',
        avatar: '👤'
    }
];

// User credentials (keeping original users + admin)
export const USERS: User[] = [
    {
        username: 'arif',
        password: 'arif123',
        role: 'admin',
        displayName: 'Arif'
    },
    {
        username: 'priyamtam',
        password: 'priyam123',
        role: 'user',
        displayName: 'Priyamtam'
    },
    {
        username: 'raiymbek',
        password: 'raiymbek123',
        role: 'limited',
        displayName: 'Raiymbek'
    }
];

// Employee Management Functions
export const getEmployees = (): Employee[] => {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem(EMPLOYEES_KEY);
    return stored ? JSON.parse(stored) : [];
};

export const saveEmployee = (employee: Employee): void => {
    if (typeof window === 'undefined') return;
    const employees = getEmployees();
    const index = employees.findIndex(e => e.id === employee.id);
    if (index >= 0) {
        employees[index] = employee;
    } else {
        employees.push(employee);
    }
    localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(employees));
};

export const deleteEmployee = (id: string): void => {
    if (typeof window === 'undefined') return;
    const employees = getEmployees().filter(e => e.id !== id);
    localStorage.setItem(EMPLOYEES_KEY, JSON.stringify(employees));
    
    // Remove employee from client assignments
    const clients = getClients();
    clients.forEach(client => {
        client.assignedEmployees = client.assignedEmployees.filter(empId => empId !== id);
    });
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
};

// Client Management Functions
export const getClients = (): Client[] => {
    if (typeof window === 'undefined') return [];
    const stored = localStorage.getItem(CLIENTS_KEY);
    return stored ? JSON.parse(stored) : [];
};

export const saveClient = (client: Client): void => {
    if (typeof window === 'undefined') return;
    const clients = getClients();
    const index = clients.findIndex(c => c.id === client.id);
    if (index >= 0) {
        clients[index] = client;
    } else {
        clients.push(client);
    }
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
};

export const deleteClient = (id: string): void => {
    if (typeof window === 'undefined') return;
    const clients = getClients().filter(c => c.id !== id);
    localStorage.setItem(CLIENTS_KEY, JSON.stringify(clients));
};

// Get clients for a specific employee
export const getClientsForEmployee = (employeeId: string): Client[] => {
    return getClients().filter(client => 
        client.assignedEmployees.includes(employeeId)
    );
};

// Get clients for user based on role
export const getClientsForUser = (user: User): Client[] => {
    if (user.role === 'admin') {
        return getClients();
    } else if (user.role === 'employee') {
        // Find employee by username
        const employees = getEmployees();
        const employee = employees.find(e => e.username === user.username);
        return employee ? getClientsForEmployee(employee.id) : [];
    }
    return [];
};

// Legacy: Role-based contact access (for backward compatibility)
export const getContactsForUser = (role: string): Contact[] => {
    switch (role) {
        case 'admin':
            return CONTACTS; // All 5 contacts
        case 'user':
            return CONTACTS.slice(0, 3); // First 3 contacts
        case 'limited':
            return CONTACTS.slice(3, 5); // Last 2 contacts (4 and 5)
        default:
            return [];
    }
};

// Validate employee login
export const validateEmployeeLogin = (username: string, password: string): User | null => {
    const employees = getEmployees();
    const employee = employees.find(e => 
        e.username.toLowerCase() === username.toLowerCase() && e.password === password
    );
    
    if (employee) {
        return {
            username: employee.username,
            password: employee.password,
            role: 'employee',
            displayName: employee.name
        };
    }
    return null;
};

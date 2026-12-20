let age: number = 25;

function greet(name: string): string {
    return "Привет, " + name;
}

interface Product {
    id: number;
    title: string;
    price: number;
    discount?: number;
}

const products: Product[] = [
    { id: 1, title: "Хлеб", price: 50},
    { id: 1, title: "Молоко", price: 90, discount: 10},
];

console.log(greet("Павел"));
console.log(age, products);
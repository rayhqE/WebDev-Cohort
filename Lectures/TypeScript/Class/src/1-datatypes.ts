let sales: number = 123_456_789;
let largeNumber: bigint = 9007199254740991n;
let course: string = "Total TypeScript";
let is_published: boolean = true;
let name: undefined = undefined;
let sym: symbol = Symbol();

let naam: any; //value&type  is undefined in js,but type is any in ts nd value is undefined

//unknown : typesafe version of any

function render(document: unknown) {
  if (typeof document === "string") {
    //...
    console.log(document);
  }
  if (typeof document === "string" && document.endsWith(".jgp")) {
    //...
    // show img
  }
}

// let numbers: number[] = [1, 2, 3, 4, 5, 6];
// let names: string[] = ["k","sds",1]

let mentor: {
  id: number;
  name: string;
  age: number;
  teaches: (sub: string[]) => void;
  address?: {
    street: string;
    pin: number;
  };
} = {
  id: 1,
  name: "piyush",
  age: 28,
  teaches: (sub: string[]) => {
    console.log(`${mentor.name} teaches: ${sub.join(", ")}`);
  },
};
// mentor.name = "raja";

//functions
function calculatePrice(team: string): number {
  if (team.toLowerCase() === "rr") {
    return 15e10; //15,000cr
  }
  if (team.toLowerCase() === "rcb") {
    return 18e10; //18,000cr
  }
  if (team.toLowerCase() === "csk") {
    return 500_000; //500,000
  }

  return NaN;
}

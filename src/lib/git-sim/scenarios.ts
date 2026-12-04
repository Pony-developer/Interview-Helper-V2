/** Starting points of the Git playground: each is a setup script for the simulator. */
export const PLAYGROUND_SCENARIOS = {
  empty: "",
  history: `git init
echo "# Shop" > README.md
git add . && git commit -m "Initial commit"
printf "apple 10\\nbread 25\\n" > prices.txt
git add . && git commit -m "Add price list"
git switch -c feature/cart
echo "cart: empty" > cart.txt
git add . && git commit -m "Add empty cart"
echo "cart: apple" > cart.txt
git commit -am "Put an apple into the cart"
git switch main
echo "milk 30" >> prices.txt
git commit -am "Add milk"
git tag v0.1`,
  conflict: `git init
printf "apple 10\\nbread 25\\nmilk 30\\n" > prices.txt
git add . && git commit -m "Add price list"
git switch -c feature/discount
sed -i 's/bread 25/bread 20/' prices.txt
git commit -am "Discount on bread"
git switch main
sed -i 's/bread 25/bread 27/' prices.txt
git commit -am "Bread got more expensive"`,
  team: `teammate commit main "Initial commit" README.md="# Team shop" --remote https://git.example.com/team/shop.git
teammate commit main "Add price list" prices.txt="apple 10\\nbread 25"
git clone https://git.example.com/team/shop.git
teammate commit main "Add milk" prices.txt="apple 10\\nbread 25\\nmilk 30"`,
  gitflow: `git init
echo "# Shop" > README.md
git add . && git commit -m "Initial commit"
git flow init -d`,
} as const;

export type PlaygroundScenario = keyof typeof PLAYGROUND_SCENARIOS;
export const SCENARIO_KEYS = Object.keys(PLAYGROUND_SCENARIOS) as PlaygroundScenario[];

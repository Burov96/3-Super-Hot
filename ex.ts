class Hero {
  private name: string;
  private hp: number;
  constructor(name: string, hp: number) {
    this.name = name;
    this.hp = hp;
  }
  greet(): string {
    return `Аз съм ${this.name}, и имам ${this.hp} кръв`;
  }
  takeDamage(amount: number) {
    this.hp -= amount;
    return this.hp;
  }
}
const conan = new Hero("Conan", 100);
// console.log(conan.greet());
conan.takeDamage(20);
// console.log(conan.greet());

class Mage extends Hero {
  public mana: number;
  constructor(name: string, hp: number, mana: number) {
    super(name, hp);
    this.mana = mana;
  }
  castBlizzard = (manaCost: number): string => {
    this.mana -= manaCost;
    return `Casted blizzard upon your foes! That costed you ${manaCost} mana and left you with ${this.mana} mana!`;
  };
}
const Gandalf = new Mage('Gandalf, the Great',100, 100);
// console.log(Gandalf.greet())
// console.log(Gandalf.takeDamage(25))
// console.log(Gandalf.takeDamage(25))


class MyButton {
    public label:string;
    private action:Function
    constructor(label:string, action:Function){
        this.label=label;
        this.action=action;
    }
    public click=():void=>{
        this.action();
    }   
    public async wait(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}
const btn=()=>{console.log(Gandalf.castBlizzard(50))}
const ATTACK = new MyButton("Attack", btn)
ATTACK.click()
async function startGamble(){
  console.log('Въртим ротативката...good luck homie')
  await ATTACK.wait(2000)
  console.log('Трак, загуби си парите. dont gamble next time, STOOOPID')
}startGamble()
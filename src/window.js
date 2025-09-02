export default class Window{
  constructor(){
    this.canvas = document.createElement("canvas")
    this.brush = this.canvas.getContext("2d")
  }
  installAnchor(element){
    element.appendChild(this.canvas);
  }
  clear(){
    this.brush.clearRect(0,0,screen.canvas.width,screen.canvas.height)
  }
  setDimensions(x,y){
    this.canvas.width=x;
    this.canvas.height=y;
  }
  drawCircle(coord,color){
    this.brush.fillStyle=color;
    this.brush.beginPath();
    this.brush.arc(coord.x,coord.y,5,0,2*Math.PI);
    this.brush.fill();
  }
  drawLabel(coord,content,textColor,outline){
    this.brush.fillStyle=textColor
    this.brush.strokeStyle=outline
    this.brush.strokeText(content,coord.x,coord.y)
    this.brush.fillText(content,coord.x,coord.y)
  }
}
// DOM Elements

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const cityName = document.getElementById("cityName");
const temperature = document.getElementById("temperature");
const condition = document.getElementById("condition");
const weatherIcon = document.getElementById("weatherIcon");

const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const uvIndex = document.getElementById("uvIndex");

const forecast = document.getElementById("forecast");

// Global Variables
let currentWeather = null;
let currentUnit = "C";


// Fetching city(name) Coordinates
async function getCoordinates(city) {

    const url =
`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`;

    const response = await fetch(url);

    const data = await response.json();

    return data;
}

// tells API to fetch weather informations(coordinates)
async function getWeather(latitude, longitude){

const url =
`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,uv_index_max&timezone=auto`;

    const response = await fetch(url);

    const data = await response.json();

    return data;

}


// Weather Descriptions
function getWeatherDescription(code){

const weatherCodes = {

0:"Clear Sky",
1:"Partly Cloudy",
2:"Partly Cloudy",
3:"Partly Cloudy",
45:"Foggy",
48:"Foggy",
51:"Drizzle",
53:"Drizzle",
55:"Drizzle",
61:"Rain",
63:"Rain",
65:"Rain",
71:"Snow",
73:"Snow",
75:"Snow",
80:"Rain Showers",
81:"Rain Showers",
82:"Rain Showers",
95:"Thunderstorm"

};

return weatherCodes[code] || "Unknown";

}

// Weather Icons
function getWeatherIcon(code){

const icons = {

0:"./assets/clear-sky.png",
1:"./assets/partly-cloudy.png",
2:"./assets/partly-cloudy.png",
3:"./assets/partly-cloudy.png",
45:"./assets/fog.png",
48:"./assets/fog.png",
51:"./assets/drizzle.png",
53:"./assets/drizzle.png",
55:"./assets/drizzle.png",
61:"./assets/rainy.png",
63:"./assets/rainy.png",
65:"./assets/rainy.png",
71:"./assets/snow.png",
73:"./assets/snow.png",
75:"./assets/snow.png",
80:"./assets/rain-showers.png",
81:"./assets/rain-showers.png",
82:"./assets/rain-showers.png",
95:"./assets/thunderstorm.png"

};

return icons[code] || "./assets/cloud.png";

}


// UV Label(states current condition based on index nos)

function getUvLabel(uv){

if(uv<=2) return "Low";

if(uv<=5) return "Moderate";

if(uv<=7) return "High";

if(uv<=10) return "Very High";

else return "Extreme";

}

// Temperature Converter celcius to fahrenheit

function convertTemperature(temp){

if(currentUnit==="C"){

return `${Math.round(temp)}°C`;

}

const fahrenheit=(temp*9/5)+32;

return `${Math.round(fahrenheit)}°F`;

}

// Forecast Day Label(converting api information to strings(current days of the week))

function getDayLabel(dateString,index){

if(index===0){ 

return "Today";

}

const date=new Date(dateString);

return date.toLocaleDateString("en-US",{

weekday:"long"

});

}

// calling Current Weather display

function updateCurrentWeather(weather,city){

currentWeather=weather;

cityName.textContent=city;

temperature.textContent=
convertTemperature(weather.current.temperature_2m);

condition.textContent=
`${getWeatherDescription(weather.current.weather_code)} • Feels like ${convertTemperature(weather.current.apparent_temperature)}`;

weatherIcon.src=
getWeatherIcon(weather.current.weather_code);

humidity.textContent=
`${weather.current.relative_humidity_2m}%`;

wind.textContent=
`${weather.current.wind_speed_10m} km/h`;

uvIndex.textContent=
getUvLabel(weather.daily.uv_index_max[0]);

}

// Display Forecast by clearing previous html, 
// allowing javacsript to write another, looping it 5 times 
// then adds it back updating the DOM once

function updateForecast(weather){

let html="";

for(let i=0;i<5;i++){

html+=` 

<div class="forecast-item">

<p>${getDayLabel(weather.daily.time[i],i)}</p>

<img src="${getWeatherIcon(weather.daily.weather_code[i])}">

<div>

<p>${convertTemperature(weather.daily.temperature_2m_max[i])}</p>

<p class="low-number">${convertTemperature(weather.daily.temperature_2m_min[i])}</p>

</div>

</div>

`;
}

if (!weather.daily) return;

forecast.innerHTML=html;
}



// saving Search History up to five times. 
// turns the search cities into buttons 
// allows javascript to perform the search function,
// upon the user clicking the history button

function saveSearch(city){

let history=
JSON.parse(localStorage.getItem("weatherHistory")) || [];

history=history.filter(item=>item!==city);

history.unshift(city);

history=history.slice(0,5);

localStorage.setItem(
"weatherHistory",
JSON.stringify(history)
);

displayHistory();

}

function displayHistory(){

const historyContainer=document.getElementById("history");

if(!historyContainer) return;

historyContainer.innerHTML="";

const history=
JSON.parse(localStorage.getItem("weatherHistory")) || [];

history.forEach(city=>{

const button=document.createElement("button");

button.textContent=city;

button.addEventListener("click",function(){

searchCity(city);

});

historyContainer.appendChild(button);

});

}


// allows user search for cities but city is not inputed, 
// user can input coordinates. if coordinate result is not found
// user is alerted "city not found"

async function searchCity(city){

if(city==="") return;

try{

const coordinates=await getCoordinates(city);

if(!coordinates.results){

alert("City not found");

return;

}

// displays city latitude and longitude results
const latitude=coordinates.results[0].latitude;

const longitude=coordinates.results[0].longitude;

const weather=
await getWeather(latitude,longitude);

updateCurrentWeather(
weather,
`${coordinates.results[0].name}, ${coordinates.results[0].country}`
);

updateForecast(weather);

saveSearch(coordinates.results[0].name);

}
catch(error){

console.log(error);

alert("Something went wrong.");

}

}


// Search Button

searchBtn.addEventListener("click",function(){

searchCity(cityInput.value.trim());

});


// keyboard enter key function incase user does not click search


cityInput.addEventListener("keypress",function(event){

if(event.key==="Enter"){

searchCity(cityInput.value.trim());

}

});


// browser communicate user current location
// and javascript displays user geolocation automatically

function getUserLocation(){

if(!navigator.geolocation){

return;

}

navigator.geolocation.getCurrentPosition(

async function(position){

try{

const latitude=position.coords.latitude;

const longitude=position.coords.longitude;

const weather=
await getWeather(latitude,longitude);

updateCurrentWeather(

weather,

"My Location"

);

updateForecast(weather);

}

catch(error){

console.log(error);

}

},

function(){

console.log("Location permission denied.");

}

);

}

// Unit Toggle- upon clicking temperature unit change and
//  temperature value is calculated

const unitToggle=document.getElementById("unitToggle");

if(unitToggle){

unitToggle.addEventListener("click",function(){

if(currentUnit==="C"){

currentUnit="F";

unitToggle.textContent="°C";

}

else{

currentUnit="C";

unitToggle.textContent="°F";

}

if(currentWeather){

temperature.textContent=
convertTemperature(currentWeather.current.temperature_2m);

condition.textContent=
`${getWeatherDescription(currentWeather.current.weather_code)} • Feels like ${convertTemperature(currentWeather.current.apparent_temperature)}`;

updateForecast(currentWeather);

}

});

}


// Loading state


const loading=document.getElementById("loading");

function showLoading(){

if(loading){

loading.style.display="block";

}

}

function hideLoading(){

if(loading){

loading.style.display="none";

}

}

// display loading after search

const oldSearchCity=searchCity;

searchCity=async function(city){

showLoading();

await oldSearchCity(city);

hideLoading();

};


// display, when windows load page(app start)


window.addEventListener("load",function(){

displayHistory();

getUserLocation();

});
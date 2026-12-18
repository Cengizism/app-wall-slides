import { useState, useEffect } from "react";
import quotesData from "./quotes.json";
import Quoter from "./Quoter";
import { Autoplay, Keyboard, EffectFade } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "./App.css";
import "swiper/css";
import "swiper/css/effect-fade";

function App() {
  const [quotes, setQuotes] = useState([]);
  const [isEnd, setIsEnd] = useState(false);

  useEffect(() => {
    setQuotes(quotesData);
  }, []);

  useEffect(() => {
    if (isEnd) {
      setQuotes((current) => [...shuffleArray(current)]);
      setIsEnd(false);
    }
  }, [isEnd]);

  function shuffleArray(unshuffled) {
    return unshuffled
      .map((value) => ({ value, sort: Math.random() }))
      .sort((a, b) => a.sort - b.sort)
      .map(({ value }) => value);
  }

  const swiperInit = (swiper) => {
    console.log(swiper.isEnd);
  };

  const slideChange = () => {
    console.log("slide change");
  };

  const sliderReachEnd = (swiper) => {
    console.log("reached end!");
    swiper.isEnd = false;
    // setIsEnd(true);
  };

  return (
    <div className="App">
      <Swiper
        modules={[Autoplay, Keyboard, EffectFade]}
        spaceBetween={50}
        slidesPerView={1}
        effect={"fade"}
        autoplay={{ delay: 100000 }}
        loop={true}
        keyboard={{ enabled: true }}
        onSwiper={swiperInit}
        onSlideChange={slideChange}
        onReachEnd={sliderReachEnd}
        className="mySwiper"
      >
        {quotes.map((quote, index) => {
          return (
            <SwiperSlide key={index}>
              <Quoter quote={quote} />
            </SwiperSlide>
          );
        })}
      </Swiper>
    </div>
  );
}

export default App;

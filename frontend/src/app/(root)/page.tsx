export const metadata = {
  title: "Home",
};

const delay = () => new Promise((resolve) => setTimeout(resolve, 1000));
const Homepage = async () => {
  await delay();
  return <div className="flex  flex-col">novacart</div>;
};

export default Homepage;

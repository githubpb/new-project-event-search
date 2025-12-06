const app = require('./app');
const { sequelize } = require('./models');
const PORT = process.env.PORT || 3000;

async function start(){
  try{
    await sequelize.authenticate();
    console.log('DB connected');
    await sequelize.sync();
  }catch(e){
    console.warn('DB connection failed', e.message);
  }

  app.listen(PORT, ()=> console.log(`Server running on ${PORT}`));
}

start();

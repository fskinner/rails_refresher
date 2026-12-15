Rails.application.routes.draw do
  # Define your application routes per the DSL in https://guides.rubyonrails.org/routing.html

  # Reveal health status on /up that returns 200 if the app boots with no exceptions, otherwise 500.
  # Can be used by load balancers and uptime monitors to verify that the app is live.
  get "up" => "rails/health#show", as: :rails_health_check

  namespace :api do
    get "hello", to: "hello#show"
    post "sign_up", to: "sessions#sign_up"
    post "sign_in", to: "sessions#sign_in"
    resources :topics, only: %i[index show create update destroy] do
      resources :notes, only: %i[index create update destroy]
    end
  end

  # Defines the root path route ("/")
  # root "posts#index"
end
